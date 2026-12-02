import * as THREE from 'three';
import type { Lang } from '../content/types';

export interface View {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

export interface ExhibitSlot {
  id: string;
  hall: string;
  root: THREE.Object3D;
  /** The object that rotates when the visitor drags in focus mode. */
  spin: THREE.Object3D;
  center: THREE.Vector3;
  size: number;
  view: View;
  /** Collision circle on the floor (x, z, r) */
  collider: [number, number, number];
  setHighlight(v: number): void;
  setLabel(lang: Lang): void;
}

export interface PortalControl {
  view: View;
  /** Point the camera flies through when crossing */
  through: THREE.Vector3;
  pick: THREE.Object3D;
  /** 0..1 – charging glow and ring spin */
  setCharge(v: number): void;
  /** 0..1 – door/membrane opening */
  setOpen(v: number): void;
  setLabel(lang: Lang): void;
  update(t: number, dt: number): void;
}

export interface World {
  id: 'past' | 'future';
  scene: THREE.Scene;
  exhibits: ExhibitSlot[];
  halls: { id: string; view: View }[];
  spawn: View;
  /** where you appear when arriving through the portal */
  arrival: View;
  portal: PortalControl;
  bloom: { strength: number; radius: number; threshold: number };
  exposure: number;
  collide(p: THREE.Vector3): void;
  hallAt(p: THREE.Vector3): string | null;
  update(t: number, dt: number): void;
  setLang(lang: Lang): void;
}

export const VORTEX_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

export const VORTEX_FRAG = /* glsl */ `
uniform float uTime; uniform float uIntensity; uniform vec3 uColA; uniform vec3 uColB;
varying vec2 vUv;
void main(){
  vec2 p = vUv*2.0-1.0;
  float r = length(p);
  if(r>1.0) discard;
  float a = atan(p.y,p.x);
  float swirl = sin(a*5.0 + r*14.0 - uTime*2.6)*0.5+0.5;
  float swirl2 = sin(-a*3.0 + r*22.0 - uTime*4.0)*0.5+0.5;
  float rings = sin(r*36.0 - uTime*6.0)*0.5+0.5;
  vec3 col = mix(uColA, uColB, swirl*0.7+swirl2*0.3);
  float edge = smoothstep(1.0, 0.75, r);
  float core = smoothstep(0.55, 0.0, r);
  float alpha = edge*(0.25+0.55*swirl*rings+0.3*swirl2)*uIntensity + core*core*uIntensity*1.4;
  gl_FragColor = vec4(col*(0.8+core*2.5), clamp(alpha,0.0,1.0));
}`;

export function vortexMaterial(a: number, b: number) {
  return new THREE.ShaderMaterial({
    vertexShader: VORTEX_VERT,
    fragmentShader: VORTEX_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.4 },
      uColA: { value: new THREE.Color(a) },
      uColB: { value: new THREE.Color(b) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

export function floatingDust(count: number, box: THREE.Box3, color: number, size: number) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = THREE.MathUtils.lerp(box.min.x, box.max.x, Math.random());
    pos[i * 3 + 1] = THREE.MathUtils.lerp(box.min.y, box.max.y, Math.random());
    pos[i * 3 + 2] = THREE.MathUtils.lerp(box.min.z, box.max.z, Math.random());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }),
  );
  const update = (t: number) => {
    const a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) + Math.sin(t * 0.3 + i) * 0.0015 + 0.0015;
      if (y > box.max.y) y = box.min.y;
      a.setY(i, y);
    }
    a.needsUpdate = true;
  };
  return { pts, update };
}
