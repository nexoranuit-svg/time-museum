import * as THREE from 'three';
import { radialTex } from './kit';

export type TunnelDir = 'forward' | 'back';

const VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;

const FRAG = /* glsl */ `
uniform float uOffset; uniform float uMix; uniform float uTime; uniform float uSpeed;
varying vec2 vUv;
float hash(float n){ return fract(sin(n)*43758.5453123); }
void main(){
  vec3 gold = vec3(1.0,0.72,0.32);
  vec3 cyan = vec3(0.25,0.75,1.0);
  vec3 violet = vec3(0.6,0.35,1.0);
  float lanes = 64.0;
  float lx = vUv.x*lanes;
  float lane = floor(lx);
  float h = hash(lane*1.37);
  float y = vUv.y*14.0 + uOffset*(0.6+h*0.8) + h*20.0;
  float s = fract(y);
  float len = 0.15 + 0.6*uSpeed*h;
  float streak = smoothstep(0.0,0.02,s)*smoothstep(len,0.0,s);
  float lineMask = 1.0 - smoothstep(0.0,0.35,abs(fract(lx)-0.5));
  vec3 base = mix(gold, cyan, smoothstep(0.0,1.0,uMix + (h-0.5)*0.4));
  base = mix(base, violet, step(0.85,h)*0.6);
  float rings = smoothstep(0.48,0.5,abs(fract(vUv.y*22.0+uOffset*0.35)-0.5))*0.6;
  float hexes = smoothstep(0.46,0.5,abs(fract(vUv.x*24.0)-0.5))*0.12;
  float depth = smoothstep(0.0,0.03,vUv.y)*smoothstep(1.0,0.55,vUv.y);
  vec3 col = base*(streak*lineMask*2.2 + rings*0.5 + hexes) + base*0.05;
  gl_FragColor = vec4(col*depth, 1.0);
}`;

export function buildTunnel() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uOffset: { value: 0 }, uMix: { value: 0 }, uTime: { value: 0 }, uSpeed: { value: 0.5 } },
    side: THREE.BackSide,
    toneMapped: false,
  });
  const L = 240;
  const geo = new THREE.CylinderGeometry(5, 5, L, 64, 1, true);
  geo.rotateX(-Math.PI / 2); // along -z, v from near to far
  const tube = new THREE.Mesh(geo, mat);
  tube.position.z = -L / 2 + 10;
  scene.add(tube);

  // rings rushing past
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.03, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    m.position.z = -i * 12;
    rings.push(m);
    scene.add(m);
  }
  // particles streaming toward the camera
  const P = 900;
  const pos = new Float32Array(P * 6);
  const seeds = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 3.6;
    seeds[i * 3] = Math.cos(a) * r;
    seeds[i * 3 + 1] = Math.sin(a) * r;
    seeds[i * 3 + 2] = -Math.random() * 160;
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, toneMapped: false });
  const lines = new THREE.LineSegments(lg, lineMat);
  scene.add(lines);
  // light at the end
  const endGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  endGlow.position.z = -150;
  endGlow.scale.setScalar(30);
  scene.add(endGlow);

  let offset = 0;
  let progress = 0;
  let dir: TunnelDir = 'forward';
  const gold = new THREE.Color(0xffc870), cyan = new THREE.Color(0x6fd8ff), tmp = new THREE.Color();

  return {
    scene,
    reset(d: TunnelDir) {
      dir = d;
      progress = 0;
      offset = 0;
    },
    /** returns progress 0..1 */
    update(dt: number, t: number, boost: boolean, steer: THREE.Vector2, camera: THREE.PerspectiveCamera) {
      const base = 0.15; // ≈ 6.5 s without boost
      const speed = base * (boost ? 2.6 : 1) * (0.6 + Math.sin(Math.min(progress, 1) * Math.PI) * 0.9);
      progress = Math.min(1, progress + speed * dt);
      const vel = 18 + speed * 400;
      offset += dt * vel * 0.12;
      const mix = dir === 'forward' ? progress : 1 - progress;
      mat.uniforms.uOffset.value = offset;
      mat.uniforms.uMix.value = mix;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uSpeed.value = Math.min(1, speed * 4);
      tmp.copy(gold).lerp(cyan, mix);
      rings.forEach((r) => {
        r.position.z += vel * dt;
        if (r.position.z > 4) r.position.z -= 14 * 12;
        (r.material as THREE.MeshBasicMaterial).color.copy(tmp);
        r.rotation.z += dt * 0.4;
      });
      const stretch = 0.4 + speed * 22;
      for (let i = 0; i < P; i++) {
        let z = seeds[i * 3 + 2] + vel * dt;
        if (z > 4) z -= 160;
        seeds[i * 3 + 2] = z;
        const x = seeds[i * 3], y = seeds[i * 3 + 1];
        pos.set([x, y, z, x, y, z - stretch], i * 6);
      }
      lg.attributes.position.needsUpdate = true;
      lineMat.color.copy(tmp);
      (endGlow.material as THREE.SpriteMaterial).color.copy(tmp);
      endGlow.scale.setScalar(20 + Math.pow(progress, 3) * 260);
      // camera: interactive steering + gentle roll
      camera.position.set(steer.x * 1.2, steer.y * 0.9, 2);
      camera.rotation.set(steer.y * 0.12, -steer.x * 0.15, Math.sin(t * 0.7) * 0.06 + steer.x * 0.2 + (dir === 'forward' ? 1 : -1) * progress * 0.6);
      return progress;
    },
  };
}
