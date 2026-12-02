import * as THREE from 'three';
import type { Lang } from '../content/types';
import { exhibitsOf, hallsOf, hallById } from '../content';
import { STRINGS } from '../i18n/strings';
import { M, at, box, cyl, tor, futureFloorTex, windowsTex, labelMesh, fit, glow, additive, FONTS, radialTex, rr } from './kit';
import { FUTURE_MODELS } from './models/future';
import { drawQR, exhibitUrl } from '../qr';
import type { ExhibitSlot, PortalControl, World } from './world';
import { vortexMaterial, floatingDust } from './world';

const R_HALL = 26;
const R_RING = 14;
const CEIL = 14;
const CYAN = 0x4fd2ff;

const ORDER = ['humanoid', 'smart-city', 'hyperloop', 'air-taxi', 'nanobots', 'bioprinter', 'fusion', 'quantum', 'mars-base'];
const SIZES: Record<string, number> = {
  humanoid: 2.1, 'smart-city': 2.5, hyperloop: 3.6, 'air-taxi': 3.0, nanobots: 2.2, bioprinter: 2.3, fusion: 2.9, quantum: 2.7, 'mars-base': 3.3, 'ai-core': 4.6,
};

export function buildFuture(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030611);
  scene.fog = new THREE.FogExp2(0x050b1c, 0.0065);
  const updaters: ((t: number, dt: number) => void)[] = [];
  const langUpdaters: ((l: Lang) => void)[] = [];
  const colliders: [number, number, number][] = [];

  /* ───── lights ───── */
  scene.add(new THREE.HemisphereLight(0x9fd0ff, 0x0a0f1e, 0.7));
  const key = new THREE.DirectionalLight(0xcfe6ff, 0.8);
  key.position.set(-6, 12, 8);
  scene.add(key);
  const coreLight = new THREE.PointLight(0x3aa0ff, 60, 30, 1.4);
  coreLight.position.set(0, 4, 0);
  scene.add(coreLight);

  /* ───── sky & city ───── */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `
      varying vec3 vP; uniform float uTime;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){
        float y = vP.y;
        vec3 top = vec3(0.01,0.015,0.05);
        vec3 hor = vec3(0.05,0.18,0.32);
        vec3 glowc = vec3(0.35,0.2,0.55);
        vec3 c = mix(hor, top, smoothstep(-0.05, 0.6, y));
        c += glowc * exp(-abs(y-0.02)*18.0) * 0.6;
        vec3 q = floor(vP*260.0);
        float s = step(0.9975, h(q)) * smoothstep(0.05, 0.4, y);
        c += vec3(s) * (0.6 + 0.4*sin(uTime*2.0 + h(q)*30.0));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat);
  scene.add(sky);
  updaters.push((t) => (skyMat.uniforms.uTime.value = t));

  // city far below (the museum sits at the top of a tower)
  const cityY = -60;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(380, 64), new THREE.MeshStandardMaterial({ color: 0x050812, emissive: 0x0a2a55, emissiveIntensity: 0.4, roughness: 1 }));
  at(ground, [0, cityY, 0], [-Math.PI / 2, 0, 0]);
  scene.add(ground);
  const bTex = windowsTex().clone();
  bTex.needsUpdate = true;
  bTex.wrapS = bTex.wrapT = THREE.RepeatWrapping;
  bTex.repeat.set(2, 4);
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  bGeo.translate(0, 0.5, 0);
  const NB = 420;
  const bMat = new THREE.MeshStandardMaterial({ color: 0x0a0f1c, emissive: 0xffffff, emissiveMap: bTex, emissiveIntensity: 0.75, roughness: 0.4, metalness: 0.6 });
  const towers = new THREE.InstancedMesh(bGeo, bMat, NB);
  const d = new THREE.Object3D();
  for (let i = 0; i < NB; i++) {
    const a = rr(0, Math.PI * 2), r = rr(60, 300);
    const landmark = r > 150 && rr(0, 1) < 0.18;
    const h = landmark ? rr(70, 105) : rr(12, 48);
    d.position.set(Math.cos(a) * r, cityY, Math.sin(a) * r);
    d.scale.set(rr(6, 16), h, rr(6, 16));
    d.rotation.y = rr(0, Math.PI);
    d.updateMatrix();
    towers.setMatrixAt(i, d.matrix);
  }
  scene.add(towers);
  // beacons + flying traffic
  const FL = 160;
  const fPos = new Float32Array(FL * 3);
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const flyers = new THREE.Points(fGeo, new THREE.PointsMaterial({ color: 0xffd38a, size: 0.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(flyers);
  const fState = Array.from({ length: FL }, (_, i) => ({ r: rr(40, 200), a: rr(0, Math.PI * 2), y: rr(-30, 25), s: rr(0.02, 0.08) * (i % 2 ? 1 : -1) }));
  updaters.push((_t, dt) => {
    fState.forEach((f, i) => {
      f.a += f.s * dt;
      fPos[i * 3] = Math.cos(f.a) * f.r; fPos[i * 3 + 1] = f.y; fPos[i * 3 + 2] = Math.sin(f.a) * f.r;
    });
    fGeo.attributes.position.needsUpdate = true;
  });

  /* ───── the rotunda ───── */
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0b0f18, metalness: 0.6, roughness: 0.18, emissive: 0x2a8cff, emissiveMap: futureFloorTex(), emissiveIntensity: 0.55 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R_HALL, 96), floorMat);
  at(floor, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  scene.add(floor);
  scene.add(at(cyl(R_HALL + 0.4, R_HALL + 0.6, 1.2, M.graphite(), 96, true), [0, -0.6, 0]));
  // glass wall + mullions
  scene.add(at(new THREE.Mesh(new THREE.CylinderGeometry(R_HALL, R_HALL, CEIL, 96, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.06, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })), [0, CEIL / 2, 0]));
  const mull = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, CEIL, 0.3), M.silver(), 40);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    d.position.set(Math.cos(a) * R_HALL, CEIL / 2, Math.sin(a) * R_HALL);
    d.rotation.set(0, -a, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    mull.setMatrixAt(i, d.matrix);
  }
  scene.add(mull);
  for (const y of [0.05, 3.2]) scene.add(at(tor(R_HALL - 0.05, 0.05, y < 1 ? glow(CYAN, 3) : M.silver(), 160), [0, y, 0], [Math.PI / 2, 0, 0]));
  // ceiling ring with skylight
  const ceil = new THREE.Mesh(new THREE.RingGeometry(9, R_HALL + 0.5, 96, 1), new THREE.MeshStandardMaterial({ color: 0x0c1220, metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }));
  at(ceil, [0, CEIL, 0], [Math.PI / 2, 0, 0]);
  scene.add(ceil);
  for (const r of [9, 13, 18, 23]) scene.add(at(tor(r, 0.06, glow(r === 9 ? 0xf2c46a : CYAN, 2.5), 128), [0, CEIL - 0.06, 0], [Math.PI / 2, 0, 0]));
  // radial ceiling ribs
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    scene.add(at(box(R_HALL - 9, 0.25, 0.2, M.silver()), [Math.cos(a) * (9 + (R_HALL - 9) / 2), CEIL - 0.15, Math.sin(a) * (9 + (R_HALL - 9) / 2)], [0, -a, 0]));
  }
  // floating light halos over the core
  const halos: THREE.Mesh[] = [];
  [6.5, 5, 3.6].forEach((r, i) => {
    const h = tor(r, 0.04, glow(i === 1 ? 0xf2c46a : CYAN, 3), 128);
    at(h, [0, 10.5 - i * 0.9, 0], [Math.PI / 2, 0, 0]);
    halos.push(h);
    scene.add(h);
  });
  updaters.push((t) => halos.forEach((h, i) => (h.rotation.x = Math.PI / 2 + Math.sin(t * 0.3 + i) * 0.08)));

  /* ───── central AI core ───── */
  const exhibits: ExhibitSlot[] = [];
  const all = exhibitsOf('future');
  const place = (id: string, pos: THREE.Vector3, platformR: number, central = false) => {
    const ex = all.find((e) => e.id === id)!;
    const root = new THREE.Group();
    root.position.copy(pos);
    scene.add(root);
    // hover platform
    const plat = new THREE.Group();
    plat.add(at(cyl(platformR, platformR * 0.92, 0.22, M.graphite(), 64), [0, 0, 0]));
    plat.add(at(tor(platformR, 0.04, glow(CYAN, 3), 96), [0, 0.11, 0], [Math.PI / 2, 0, 0]));
    plat.add(at(new THREE.Mesh(new THREE.CircleGeometry(platformR * 1.3, 48), additive(CYAN, 0.35, radialTex())), [0, -0.14, 0], [Math.PI / 2, 0, 0]));
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf2c46a, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
    const hl = at(new THREE.Mesh(new THREE.RingGeometry(platformR + 0.15, platformR + 0.3, 96), ringMat), [0, -0.1, 0], [-Math.PI / 2, 0, 0]);
    plat.add(hl);
    const baseY = central ? 0.4 : 0.75;
    plat.position.y = baseY;
    root.add(plat);
    // floor glow + projector beam
    root.add(at(new THREE.Mesh(new THREE.CircleGeometry(platformR * 1.4, 48), additive(CYAN, 0.25, radialTex())), [0, 0.02, 0], [-Math.PI / 2, 0, 0]));
    if (!central) root.add(at(cyl(0.25, 0.4, 0.75, M.silver(), 24), [0, 0.37, 0]));

    const model = FUTURE_MODELS[id]();
    if (model.userData.needsClipping) root.userData.needsClipping = true;
    const f = fit(model, SIZES[id]);
    const spin = new THREE.Group();
    spin.add(f.wrapper);
    spin.position.y = 0.12;
    plat.add(spin);
    // face the centre (or the arrival gate for the core)
    const face = central ? 0 : Math.atan2(-pos.x, -pos.z);
    spin.rotation.y = face + (central ? 0 : 0.35);
    model.traverse((o) => o.userData.update && updaters.push(o.userData.update));
    const phase = rr(0, 6);
    updaters.push((t) => (plat.position.y = baseY + Math.sin(t * 0.9 + phase) * 0.06));

    // holographic info panel
    const panel = labelMesh(2.3, 1.15, 700);
    const out = pos.clone().setY(0).normalize();
    const tangent = new THREE.Vector3(-out.z, 0, out.x);
    if (!central) {
      panel.mesh.position.copy(pos).addScaledVector(out, -platformR - 0.2).addScaledVector(tangent, platformR + 0.6).setY(2.4);
      panel.mesh.lookAt(new THREE.Vector3(0, 2.4, 0).add(tangent.clone().multiplyScalar(4)));
      scene.add(panel.mesh);
      scene.add(at(cyl(0.02, 0.02, 1.8, glow(CYAN, 2), 6), [panel.mesh.position.x, 0.9, panel.mesh.position.z]));
    } else {
      panel.mesh.position.set(0, 6.4, 0);
      updaters.push(() => panel.mesh.lookAt(camRef.pos.x, 6.4, camRef.pos.z));
      scene.add(panel.mesh);
    }
    langUpdaters.push((l) =>
      panel.draw({
        rtl: l === 'ar',
        pad: 34,
        bg: (g, w, h) => {
          g.fillStyle = 'rgba(8,30,60,0.55)';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(120,220,255,0.9)';
          g.lineWidth = 4;
          g.strokeRect(6, 6, w - 12, h - 12);
          g.fillStyle = 'rgba(242,196,106,0.95)';
          g.fillRect(6, 6, 120, 8);
          const q = 150;
          drawQR(g, exhibitUrl('future', id), l === 'ar' ? 30 : w - q - 30, (h - q) / 2, q, '#04121f', '#bfefff');
        },
        align: 'start',
        reserve: 180,
        lines: [
          { text: `${hallById(ex.hall).name[l].toUpperCase()}  ·  ${ex.year}`, size: 26, color: '#9fe8ff', font: FONTS.tech, weight: 600, gap: 10, letterSpacing: 2 },
          { text: ex.title[l], size: 46, color: '#ffffff', font: FONTS.tech, weight: 700, maxLines: 2, gap: 10 },
          { text: STRINGS[l].speculative.toUpperCase(), size: 22, color: '#f2c46a', font: FONTS.tech, weight: 600, letterSpacing: 3 },
        ],
      }),
    );

    const center = new THREE.Vector3(pos.x, baseY + 0.12 + f.height / 2, pos.z);
    const dist = central ? 9 : Math.max(3.4, SIZES[id] * 1.2 + 1.6);
    const toward = central ? new THREE.Vector3(0, 0, 1) : out.clone().multiplyScalar(-1).addScaledVector(tangent, -0.25).normalize();
    const viewPos = center.clone().addScaledVector(toward, dist);
    viewPos.y = central ? 2.4 : Math.max(1.7, center.y + 0.3);
    const collider: [number, number, number] = [pos.x, pos.z, platformR + 0.5];
    colliders.push(collider);
    exhibits.push({
      id, hall: ex.hall, root, spin, center, size: SIZES[id],
      view: { pos: viewPos, look: center.clone() },
      collider,
      setHighlight: (v) => (ringMat.opacity = v),
      setLabel: () => {},
    });
  };
  const camRef = { pos: new THREE.Vector3(0, 0, 20) };

  place('ai-core', new THREE.Vector3(0, 0, 0), 3.2, true);
  ORDER.forEach((id, i) => {
    const a = ((i + 1) / 10) * Math.PI * 2;
    place(id, new THREE.Vector3(Math.sin(a) * R_RING, 0, Math.cos(a) * R_RING), 1.9);
  });

  /* ───── return gate ───── */
  const gate = buildGate(new THREE.Vector3(0, 0, 22.4));
  scene.add(gate.group);
  updaters.push(gate.control.update);
  langUpdaters.push(gate.control.setLabel);
  colliders.push([0, 23.2, 3.4]);

  const motes = floatingDust(400, new THREE.Box3(new THREE.Vector3(-20, 0.3, -20), new THREE.Vector3(20, 12, 20)), 0x9fe8ff, 0.05);
  scene.add(motes.pts);
  updaters.push(motes.update);

  const sectors = hallsOf('future').map((h) => {
    const first = exhibits.find((e) => e.hall === h.id)!;
    return { id: h.id, view: first.view };
  });
  sectors.push({ id: 'portal', view: gate.control.view });

  return {
    id: 'future',
    scene,
    exhibits,
    halls: sectors,
    spawn: { pos: new THREE.Vector3(0, 1.65, 17), look: new THREE.Vector3(0, 2.6, 0) },
    arrival: { pos: new THREE.Vector3(0, 1.65, 17), look: new THREE.Vector3(0, 2.6, 0) },
    portal: gate.control,
    bloom: { strength: 0.85, radius: 0.55, threshold: 0.62 },
    exposure: 1.0,
    collide(p) {
      const r = Math.hypot(p.x, p.z);
      const max = R_HALL - 1.2;
      if (r > max) { p.x *= max / r; p.z *= max / r; }
      for (const [cx, cz, rr2] of colliders) {
        const dx = p.x - cx, dz = p.z - cz;
        const dd = Math.hypot(dx, dz);
        if (dd < rr2 && dd > 1e-4) { p.x = cx + (dx / dd) * rr2; p.z = cz + (dz / dd) * rr2; }
      }
      camRef.pos.copy(p);
    },
    hallAt(p) {
      if (p.z > 20.5 && Math.abs(p.x) < 5) return 'portal';
      let best: string | null = 'ai', bd = 7.5;
      for (const e of exhibits) {
        const dd = Math.hypot(p.x - e.root.position.x, p.z - e.root.position.z);
        if (dd < bd) { bd = dd; best = e.hall; }
      }
      return best;
    },
    update(t, dt) { for (const u of updaters) u(t, dt); },
    setLang(l) { for (const u of langUpdaters) u(l); },
  };
}

function buildGate(base: THREE.Vector3) {
  const group = new THREE.Group();
  group.position.copy(base);
  group.rotation.y = Math.PI; // face the centre
  const cy = 4.0;
  group.add(at(cyl(5, 5.4, 0.3, M.graphite(), 64), [0, 0.15, 0]));
  group.add(at(tor(5, 0.05, glow(0xf2c46a, 3), 96), [0, 0.31, 0], [Math.PI / 2, 0, 0]));
  const outer = at(tor(3.7, 0.38, M.silver(), 96), [0, cy, 0]);
  group.add(outer);
  const goldRing = at(tor(3.25, 0.12, M.gold(), 96), [0, cy, 0.1]);
  group.add(goldRing);
  // chevrons
  const chevMats: THREE.MeshStandardMaterial[] = [];
  const chevrons = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.PI / 2;
    const m = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: CYAN, emissiveIntensity: 1 });
    chevMats.push(m);
    chevrons.add(at(box(0.5, 0.25, 0.9, m), [Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0], [0, 0, a]));
  }
  at(chevrons, [0, cy, 0]);
  group.add(chevrons);
  // supports
  for (const s of [-1, 1]) {
    group.add(at(box(0.6, 2.2, 1.0, M.graphite()), [s * 2.9, 1.2, 0], [0, 0, s * 0.35]));
  }
  const vortex = vortexMaterial(0x3aa8ff, 0xf2b84a);
  const membrane = at(new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), vortex), [0, cy, 0]);
  group.add(membrane);
  const light = new THREE.PointLight(0xf2c46a, 20, 18, 1.5);
  light.position.set(0, cy, 2);
  group.add(light);
  const title = labelMesh(7, 0.9, 1200);
  at(title.mesh, [0, cy + 4.9, 0]);
  group.add(title.mesh);

  let charge = 0, open = 0;
  const worldThrough = base.clone().add(new THREE.Vector3(0, cy, 4));
  const control: PortalControl = {
    view: { pos: new THREE.Vector3(base.x, 1.8, base.z - 8.5), look: new THREE.Vector3(base.x, cy, base.z) },
    through: worldThrough,
    pick: group,
    setCharge: (v) => (charge = v),
    setOpen: (v) => (open = v),
    setLabel(l) {
      title.draw({
        rtl: l === 'ar',
        lines: [{ text: STRINGS[l].portalReturn.toUpperCase(), size: 66, color: '#ffe3a8', font: FONTS.tech, weight: 700, letterSpacing: 8 }],
      });
    },
    update(t, dt) {
      chevrons.rotation.z += dt * (0.05 + charge * 2);
      goldRing.rotation.z -= dt * (0.1 + charge);
      chevMats.forEach((m, i) => {
        const lit = charge > 0 ? (i / 9 < charge * 1.2 ? 1 : 0) : 0;
        m.emissive.setHex(lit ? 0xf2c46a : CYAN);
        m.emissiveIntensity = 1 + lit * 4 + Math.max(0, Math.sin(t * 2 - i)) * 0.6;
      });
      vortex.uniforms.uTime.value = t * (1 + charge * 2.5);
      vortex.uniforms.uIntensity.value = 0.45 + charge * 0.6 + open * 1.2;
      membrane.scale.setScalar(1 + open * 0.05);
      light.intensity = 20 + charge * 60 + open * 120;
    },
  };
  return { group, control };
}
