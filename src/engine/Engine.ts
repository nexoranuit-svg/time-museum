import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Lang, WorldId } from '../content/types';
import { exhibitById } from '../content';
import { buildPast } from './worldPast';
import type { ExhibitSlot, View, World } from './world';
import { buildTunnel, type TunnelDir } from './tunnel';
import { Sound } from './audio';

export type Near = { type: 'exhibit'; id: string } | { type: 'portal' } | null;

export interface EngineEvents {
  onProgress(p: number): void;
  onReady(): void;
  onWorld(w: WorldId | 'tunnel'): void;
  onHall(id: string | null): void;
  onHover(id: string | null): void;
  onNear(n: Near): void;
  onSelect(id: string): void;
  onFade(alpha: number): void;
  onTunnel(info: { year: number; progress: number; dir: TunnelDir } | null): void;
  onFocus(id: string | null): void;
}

type Mode = 'walk' | 'tween' | 'focus' | 'portal' | 'tunnel' | 'arrive';

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export class Engine {
  readonly sound = new Sound();
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private renderPass: RenderPass;
  private bloom: UnrealBloomPass;
  private bloomOn = true;
  private envTex: THREE.Texture;
  private past!: World;
  private future: World | null = null;
  private world!: World;
  private tunnel = buildTunnel();
  private tunnelDir: TunnelDir = 'forward';
  private mode: Mode = 'walk';
  private lang: Lang;
  private raf = 0;
  private clock = new THREE.Clock();
  private t = 0;
  private yaw = 0;
  private pitch = 0;
  private vel = new THREE.Vector3();
  private keys = new Set<string>();
  private joy = new THREE.Vector2();
  private boost = false;
  private steer = new THREE.Vector2();
  private tween: { from: THREE.Vector3; to: THREE.Vector3; y0: number; y1: number; p0: number; p1: number; t: number; d: number; done?: () => void } | null = null;
  private focusId: string | null = null;
  private focusSpin = 0;
  private focusIdle = 0;
  private hoverId: string | null = null;
  private nearKey = '';
  private hallId: string | null = null;
  private fade = 0;
  private fadeTarget = 0;
  private fadeSpeed = 2;
  private seq = 0;
  private pendingFocus: string | null = null;
  private highlight = new Map<string, number>();
  private viewShift = new THREE.Vector2();
  private viewShiftTarget = new THREE.Vector2();
  private ray = new THREE.Raycaster();
  private pointer = { down: false, x: 0, y: 0, sx: 0, sy: 0, moved: 0, id: -1, lastMove: 0 };
  private disposed = false;
  private fpsSamples: number[] = [];
  private pixelRatio: number;
  private lowPower: boolean;
  private baseFov = 62;

  constructor(private canvas: HTMLCanvasElement, private ev: EngineEvents, lang: Lang) {
    this.lang = lang;
    this.lowPower = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowPower, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.pixelRatio = Math.min(window.devicePixelRatio, this.lowPower ? 1.3 : 1.75);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.05, 1200);
    this.camera.rotation.order = 'YXZ';
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.5, 0.8);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.bindInput();
    this.resize();
  }

  /* ═════════════ lifecycle ═════════════ */
  async init() {
    this.ev.onProgress(0.15);
    await new Promise((r) => setTimeout(r, 30));
    this.past = this.prepare(buildPast());
    this.ev.onProgress(0.6);
    this.useWorld(this.past, this.past.spawn);
    await new Promise((r) => setTimeout(r, 30));
    try {
      await this.renderer.compileAsync(this.past.scene, this.camera);
    } catch { /* older drivers: compile lazily */ }
    this.ev.onProgress(1);
    this.clock.start();
    this.loop();
    this.ev.onReady();
    // build the future wing in the background so the portal crossing is seamless
    const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 1200));
    idle(() => this.ensureFuture(), { timeout: 4000 });
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.unbind();
    this.renderer.dispose();
  }

  private async ensureFuture() {
    if (this.future || this.disposed) return this.future!;
    const { buildFuture } = await import('./worldFuture');
    if (!this.future) {
      this.future = this.prepare(buildFuture());
      try { await this.renderer.compileAsync(this.future.scene, this.camera); } catch { /* noop */ }
    }
    return this.future;
  }

  private prepare(w: World) {
    w.scene.environment = this.envTex;
    w.scene.environmentIntensity = w.id === 'past' ? 0.45 : 0.6;
    w.setLang(this.lang);
    // light cones, glows and pools must not block clicks
    w.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m && (m as THREE.MeshBasicMaterial).blending === THREE.AdditiveBlending) o.raycast = () => {};
    });
    return w;
  }

  private useWorld(w: World, at: View) {
    this.world = w;
    this.renderPass.scene = w.scene;
    this.bloom.strength = w.bloom.strength;
    this.bloom.radius = w.bloom.radius;
    this.bloom.threshold = w.bloom.threshold;
    this.renderer.toneMappingExposure = w.exposure;
    this.camera.position.copy(at.pos);
    this.lookAt(at.look);
    this.vel.set(0, 0, 0);
    this.hallId = null;
    this.ev.onWorld(w.id);
    this.sound.ambience(w.id);
  }

  get currentWorld(): WorldId { return this.world.id; }

  setLang(l: Lang) {
    this.lang = l;
    this.past?.setLang(l);
    this.future?.setLang(l);
  }

  /* ═════════════ public commands ═════════════ */
  setJoystick(x: number, y: number) { this.joy.set(x, y); }
  setBoost(b: boolean) { this.boost = b; }
  setViewShift(x: number, y = 0) { this.viewShiftTarget.set(x, y); }

  interact() {
    if (this.mode !== 'walk') return;
    if (this.nearKey === 'portal') return this.activatePortal();
    if (this.nearKey.startsWith('ex:')) this.ev.onSelect(this.nearKey.slice(3));
  }

  focusExhibit(id: string) {
    const ex = exhibitById(id);
    if (!ex) return;
    if (ex.world !== this.world.id) {
      this.pendingFocus = id;
      this.activatePortal();
      return;
    }
    if (this.mode === 'portal' || this.mode === 'tunnel' || this.mode === 'arrive') return;
    const slot = this.world.exhibits.find((e) => e.id === id)!;
    this.focusId = id;
    this.focusSpin = 0;
    this.focusIdle = 0;
    this.ev.onFocus(id);
    this.sound.chime(this.world.id === 'future');
    this.travel(slot.view, () => (this.mode = 'focus'), 'focus');
  }

  unfocus() {
    if (!this.focusId) return;
    const slot = this.slot(this.focusId);
    this.focusId = null;
    this.ev.onFocus(null);
    if (slot) {
      slot.spin.userData.extra = 0;
    }
    if (this.mode === 'focus' || this.mode === 'tween') this.mode = 'walk';
  }

  goToHall(id: string) {
    if (this.mode === 'portal' || this.mode === 'tunnel' || this.mode === 'arrive') return;
    const h = this.world.halls.find((x) => x.id === id);
    if (!h) return;
    this.unfocus();
    this.travel(h.view, () => (this.mode = 'walk'));
  }

  /** Jump to a world without the tunnel (used for deep links). */
  async teleport(w: WorldId) {
    if (w === this.world.id) return;
    const target = w === 'past' ? this.past : await this.ensureFuture();
    this.useWorld(target, target.spawn);
  }

  activatePortal() {
    if (this.mode === 'portal' || this.mode === 'tunnel' || this.mode === 'arrive') return;
    this.unfocus();
    if (this.world.id === 'past') this.ensureFuture();
    const view = this.world.portal.view;
    const go = () => {
      this.mode = 'portal';
      this.seq = 0;
      this.sound.sweep(5, true);
    };
    if (this.camera.position.distanceTo(view.pos) > 1.2) this.travel(view, go);
    else go();
  }

  /** Renders a clean frame and returns it as an image (for share cards). */
  capture(): string {
    this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.render();
    const url = this.canvas.toDataURL('image/jpeg', 0.9);
    this.applyViewOffset();
    return url;
  }

  /* ═════════════ camera helpers ═════════════ */
  private lookAt(p: THREE.Vector3) {
    const d = p.clone().sub(this.camera.position);
    this.yaw = Math.atan2(-d.x, -d.z);
    this.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  private anglesTo(pos: THREE.Vector3, look: THREE.Vector3) {
    const d = look.clone().sub(pos);
    let y = Math.atan2(-d.x, -d.z);
    while (y - this.yaw > Math.PI) y -= Math.PI * 2;
    while (y - this.yaw < -Math.PI) y += Math.PI * 2;
    return { yaw: y, pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
  }

  /** Smooth camera move; long moves use a quick fade to avoid clipping through walls. */
  private travel(view: View, done?: () => void, kind: 'walk' | 'focus' = 'walk') {
    const dist = this.camera.position.distanceTo(view.pos);
    const crossesWalls = this.world.id === 'past' && Math.abs(Math.floor(-this.camera.position.z / 20) - Math.floor(-view.pos.z / 20)) >= 1 && dist > 8;
    if (dist > 26 || crossesWalls) {
      this.mode = 'tween';
      this.fadeTo(1, 4);
      setTimeout(() => {
        this.camera.position.copy(view.pos).add(view.pos.clone().sub(view.look).setY(0).normalize().multiplyScalar(kind === 'focus' ? 1.2 : 2));
        this.lookAt(view.look);
        this.fadeTo(0, 2.5);
        this.startTween(view, 0.9, done);
      }, 260);
      return;
    }
    this.startTween(view, THREE.MathUtils.clamp(dist / 5, 0.7, 2.2), done);
  }

  private startTween(view: View, d: number, done?: () => void) {
    const a = this.anglesTo(view.pos, view.look);
    this.tween = { from: this.camera.position.clone(), to: view.pos.clone(), y0: this.yaw, y1: a.yaw, p0: this.pitch, p1: a.pitch, t: 0, d, done };
    this.mode = 'tween';
  }

  private fadeTo(v: number, speed = 2) {
    this.fadeTarget = v;
    this.fadeSpeed = speed;
  }

  private slot(id: string): ExhibitSlot | undefined {
    return this.world.exhibits.find((e) => e.id === id);
  }

  /* ═════════════ main loop ═════════════ */
  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.t += dt;
    this.adaptQuality(dt);

    // fade
    if (this.fade !== this.fadeTarget) {
      const s = Math.sign(this.fadeTarget - this.fade);
      this.fade = clamp01(this.fade + s * dt * this.fadeSpeed);
      if ((s > 0 && this.fade > this.fadeTarget) || (s < 0 && this.fade < this.fadeTarget)) this.fade = this.fadeTarget;
      this.ev.onFade(this.fade);
    }

    if (this.mode === 'tunnel') {
      this.updateTunnel(dt);
      return;
    }

    this.world.update(this.t, dt);
    if (this.mode === 'walk') this.updateWalk(dt);
    else if (this.mode === 'tween') this.updateTween(dt);
    else if (this.mode === 'focus') this.updateFocus(dt);
    else if (this.mode === 'portal') this.updatePortal(dt);
    else if (this.mode === 'arrive') {
      this.seq += dt;
      if (this.seq > 1.0) {
        this.mode = 'walk';
        if (this.pendingFocus) {
          const id = this.pendingFocus;
          this.pendingFocus = null;
          setTimeout(() => this.ev.onSelect(id), 300);
        }
      }
    }
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.updateAwareness(dt);
    this.applyViewOffset();
    this.render();
  };

  private render() {
    if (this.bloomOn) this.composer.render();
    else this.renderer.render(this.renderPass.scene, this.camera);
  }

  private applyViewOffset() {
    this.viewShift.lerp(this.viewShiftTarget, 0.12);
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (this.viewShift.length() > 0.5) this.camera.setViewOffset(w, h, this.viewShift.x, this.viewShift.y, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  private updateWalk(dt: number) {
    const f = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) + -this.joy.y;
    const s = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) + this.joy.x;
    const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 7 : 3.4;
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const want = fwd.multiplyScalar(f).add(right.multiplyScalar(s));
    if (want.lengthSq() > 1) want.normalize();
    want.multiplyScalar(speed);
    this.vel.lerp(want, 1 - Math.exp(-dt * 8));
    const p = this.camera.position;
    p.addScaledVector(this.vel, dt);
    this.world.collide(p);
    const moving = this.vel.length();
    p.y = 1.65 + Math.sin(this.t * 7) * 0.025 * Math.min(1, moving / 3);
  }

  private updateTween(dt: number) {
    const tw = this.tween;
    if (!tw) return;
    tw.t += dt / tw.d;
    const k = ease(clamp01(tw.t));
    this.camera.position.lerpVectors(tw.from, tw.to, k);
    this.yaw = THREE.MathUtils.lerp(tw.y0, tw.y1, k);
    this.pitch = THREE.MathUtils.lerp(tw.p0, tw.p1, k);
    if (tw.t >= 1) {
      this.tween = null;
      this.mode = 'walk';
      tw.done?.();
    }
  }

  private updateFocus(dt: number) {
    const slot = this.focusId && this.slot(this.focusId);
    if (!slot) return;
    this.focusIdle += dt;
    if (!this.pointer.down && this.focusIdle > 2.5) this.focusSpin = THREE.MathUtils.lerp(this.focusSpin, 0.25, dt);
    slot.spin.rotation.y += this.focusSpin * dt;
    if (this.pointer.down) this.focusSpin *= 0.9;
    else if (this.focusIdle < 2.5) this.focusSpin *= Math.exp(-dt * 2);
  }

  private updatePortal(dt: number) {
    this.seq += dt;
    const s = this.seq;
    const p = this.world.portal;
    p.setCharge(clamp01(s / 1.6));
    p.setOpen(clamp01((s - 1.6) / 1.8));
    if (s > 1.55 && s - dt <= 1.55) this.sound.boom();
    // subtle shake
    const shake = clamp01(s / 1.6) * (s < 3.4 ? 0.006 : 0.002);
    this.yaw += (Math.random() - 0.5) * shake;
    this.pitch += (Math.random() - 0.5) * shake;
    if (s > 3.1) {
      if (!this.tween) {
        const to = p.through.clone();
        const a = this.anglesTo(this.camera.position, to);
        this.tween = { from: this.camera.position.clone(), to, y0: this.yaw, y1: a.yaw, p0: this.pitch, p1: a.pitch * 0.5, t: 0, d: 2.0 };
      }
      const tw = this.tween;
      tw.t += dt / tw.d;
      const k = clamp01(tw.t);
      this.camera.position.lerpVectors(tw.from, tw.to, k * k);
      this.yaw = THREE.MathUtils.lerp(tw.y0, tw.y1, ease(k));
      this.pitch = THREE.MathUtils.lerp(tw.p0, tw.p1, ease(k));
      this.camera.fov = this.baseFov + k * 28;
      this.camera.updateProjectionMatrix();
    }
    if (s > 4.2 && this.fadeTarget !== 1) this.fadeTo(1, 1.4);
    if (s > 5.0 && this.fade >= 1) {
      this.tween = null;
      p.setCharge(0);
      p.setOpen(0);
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
      this.startTunnel(this.world.id === 'past' ? 'forward' : 'back');
    }
  }

  private startTunnel(dir: TunnelDir) {
    this.mode = 'tunnel';
    this.tunnelDir = dir;
    this.tunnel.reset(dir);
    this.renderPass.scene = this.tunnel.scene;
    this.bloom.strength = 1.1;
    this.bloom.threshold = 0.2;
    this.bloom.radius = 0.6;
    this.renderer.toneMappingExposure = 1;
    this.camera.clearViewOffset();
    this.fadeTo(0, 1.8);
    this.ev.onWorld('tunnel');
    this.ev.onHall(null);
    this.ev.onNear(null);
    this.nearKey = '';
    this.sound.ambience('tunnel');
    this.sound.sweep(6.5, dir === 'forward');
  }

  private updateTunnel(dt: number) {
    const p = this.tunnel.update(dt, this.t, this.boost, this.steer, this.camera);
    const fwd = this.tunnelDir === 'forward';
    const k = p * p * (3 - 2 * p);
    const year = fwd ? 2026 + k * (2060 - 2026) : Math.round(2060 - k * (2060 - 1440));
    this.ev.onTunnel({ year: Math.round(year), progress: p, dir: this.tunnelDir });
    if (p > 0.9 && this.fadeTarget !== 1) this.fadeTo(1, 2.2);
    this.render();
    if (p >= 1 && this.fade >= 1) this.arrive();
  }

  private async arrive() {
    if (this.mode !== 'tunnel') return;
    this.mode = 'arrive';
    const target = this.tunnelDir === 'forward' ? await this.ensureFuture() : this.past;
    this.camera.rotation.set(0, 0, 0);
    this.useWorld(target, target.arrival);
    this.ev.onTunnel(null);
    this.seq = 0;
    this.sound.chime(target.id === 'future');
    this.fadeTo(0, 0.9);
  }

  /* ═════════════ awareness: hall, nearby exhibit, highlight ═════════════ */
  private updateAwareness(dt: number) {
    const pos = this.camera.position;
    const hall = this.world.hallAt(pos);
    if (hall !== this.hallId) {
      this.hallId = hall;
      this.ev.onHall(hall);
    }
    let near = '';
    if (this.mode === 'walk') {
      const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      let best = 4.8;
      for (const e of this.world.exhibits) {
        const d = new THREE.Vector3(e.center.x - pos.x, 0, e.center.z - pos.z);
        const dist = d.length() - e.size * 0.35;
        if (dist < best && d.normalize().dot(fwd) > 0.45) {
          best = dist;
          near = 'ex:' + e.id;
        }
      }
      const pv = this.world.portal.view;
      const toDoor = new THREE.Vector3(pv.look.x - pos.x, 0, pv.look.z - pos.z);
      if (Math.hypot(pos.x - pv.pos.x, pos.z - pv.pos.z) < 5 && toDoor.normalize().dot(fwd) > 0.6) near = 'portal';
    }
    if (near !== this.nearKey) {
      this.nearKey = near;
      this.ev.onNear(near === 'portal' ? { type: 'portal' } : near ? { type: 'exhibit', id: near.slice(3) } : null);
    }
    for (const e of this.world.exhibits) {
      const target = e.id === this.focusId || e.id === this.hoverId || 'ex:' + e.id === this.nearKey ? 1 : 0;
      const cur = this.highlight.get(e.id) ?? 0;
      const nv = cur + (target - cur) * Math.min(1, dt * 6);
      if (Math.abs(nv - cur) > 0.001) {
        this.highlight.set(e.id, nv);
        e.setHighlight(nv);
      }
    }
  }

  private adaptQuality(dt: number) {
    if (this.t < 2 || this.t > 14 || this.mode === 'tunnel') return;
    this.fpsSamples.push(dt);
    if (this.fpsSamples.length < 90) return;
    const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    this.fpsSamples = [];
    const fps = 1 / avg;
    if (fps < 42 && this.pixelRatio > 0.8) {
      this.pixelRatio = Math.max(0.75, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.resize();
    } else if (fps < 30 && this.bloomOn) {
      this.bloomOn = false;
    }
  }

  /* ═════════════ input ═════════════ */
  private pick(cx: number, cy: number): { ex?: string; portal?: boolean } {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [...this.world.exhibits.map((e) => e.root), this.world.portal.pick];
    const hits = this.ray.intersectObjects(targets, true);
    for (const h of hits) {
      if (h.distance > 40) break;
      let o: THREE.Object3D | null = h.object;
      while (o) {
        if (o === this.world.portal.pick) return { portal: true };
        const ex = this.world.exhibits.find((e) => e.root === o);
        if (ex) return { ex: ex.id };
        o = o.parent;
      }
    }
    return {};
  }

  private onDown = (e: PointerEvent) => {
    if (this.pointer.down) return;
    this.sound.unlock();
    this.pointer = { ...this.pointer, down: true, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0, id: e.pointerId };
    this.canvas.setPointerCapture(e.pointerId);
    if (this.mode === 'tunnel') this.boost = true;
  };

  private onMove = (e: PointerEvent) => {
    if (this.mode === 'tunnel') {
      const r = this.canvas.getBoundingClientRect();
      this.steer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    }
    if (this.pointer.down && e.pointerId === this.pointer.id) {
      const dx = e.clientX - this.pointer.x, dy = e.clientY - this.pointer.y;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.pointer.moved += Math.abs(dx) + Math.abs(dy);
      const k = e.pointerType === 'touch' ? 0.006 : 0.0038;
      if (this.mode === 'walk') {
        this.yaw += dx * k;
        this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -1.2, 1.2);
      } else if (this.mode === 'focus') {
        const slot = this.focusId && this.slot(this.focusId);
        if (slot) slot.spin.rotation.y += dx * 0.012;
        this.focusSpin = dx * 0.4;
        this.focusIdle = 0;
      }
      return;
    }
    if (e.pointerType === 'mouse' && (this.mode === 'walk' || this.mode === 'focus')) {
      const now = performance.now();
      if (now - this.pointer.lastMove < 60) return;
      this.pointer.lastMove = now;
      const hit = this.pick(e.clientX, e.clientY);
      const id = hit.ex ?? null;
      this.canvas.style.cursor = hit.ex || hit.portal ? 'pointer' : 'grab';
      if (id !== this.hoverId) {
        this.hoverId = id;
        this.ev.onHover(id);
      }
    }
  };

  private onUp = (e: PointerEvent) => {
    if (e.pointerId !== this.pointer.id) return;
    this.pointer.down = false;
    if (this.mode === 'tunnel') this.boost = this.keys.has('Space');
    if (this.pointer.moved < 8 && (this.mode === 'walk' || this.mode === 'focus')) {
      const hit = this.pick(e.clientX, e.clientY);
      if (hit.portal) this.activatePortal();
      else if (hit.ex && hit.ex !== this.focusId) this.ev.onSelect(hit.ex);
    }
  };

  private onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.type === 'keydown') {
      this.sound.unlock();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && (e.target as HTMLElement)?.tagName !== 'BUTTON') e.preventDefault();
      this.keys.add(e.code);
      if (e.code === 'KeyE' && !e.repeat) this.interact();
      if (e.code === 'Space' && this.mode === 'tunnel') this.boost = true;
    } else {
      this.keys.delete(e.code);
      if (e.code === 'Space') this.boost = false;
    }
  };

  private onBlur = () => this.keys.clear();
  private ro = new ResizeObserver(() => this.resize());

  private bindInput() {
    this.canvas.addEventListener('pointerdown', this.onDown);
    this.canvas.addEventListener('pointermove', this.onMove);
    this.canvas.addEventListener('pointerup', this.onUp);
    this.canvas.addEventListener('pointercancel', this.onUp);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
    window.addEventListener('blur', this.onBlur);
    this.ro.observe(this.canvas);
  }
  private unbind() {
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('pointercancel', this.onUp);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    window.removeEventListener('blur', this.onBlur);
    this.ro.disconnect();
  }

  private resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.baseFov = w < h ? 72 : 62;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
  }
}
