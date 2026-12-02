import * as THREE from 'three';
import { M, at, box, cyl, sph, tor, rod, v, glow, holo, onUpdate, rr, rand, additive } from '../kit';

type Builder = () => THREE.Group;
const CYAN = 0x4fd2ff;
const BLUE = 0x2a6bff;

/* ───────────── AI core ───────────── */
const aiCore: Builder = () => {
  const g = new THREE.Group();
  const core = new THREE.Group();
  core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({ color: 0x0a1a33, emissive: 0x2a8cff, emissiveIntensity: 1.4, roughness: 0.2, metalness: 0.5, flatShading: true })));
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, toneMapped: false }));
  core.add(shell);
  // neural nodes on a sphere, with links
  const N = 90;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    pts.push(v(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(1.45));
  }
  const nodeGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const nodes = new THREE.Points(nodeGeo, new THREE.PointsMaterial({ color: 0x9fe8ff, size: 0.09, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  core.add(nodes);
  const seg: number[] = [];
  pts.forEach((p, i) => pts.forEach((q, j) => { if (j > i && p.distanceTo(q) < 0.55) seg.push(p.x, p.y, p.z, q.x, q.y, q.z); }));
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  const links = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, toneMapped: false }));
  core.add(links);
  // pulses travelling along links
  const pulseGeo = new THREE.BufferGeometry();
  const P = 40;
  const pulsePos = new Float32Array(P * 3);
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  const pulses = new THREE.Points(pulseGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  core.add(pulses);
  const pulseState = Array.from({ length: P }, () => ({ s: Math.floor(rr(0, seg.length / 6)), t: rand() }));
  at(core, [0, 2.2, 0]);
  g.add(core);
  // orbit rings
  const rings: THREE.Mesh[] = [];
  [1.9, 2.15, 2.4].forEach((r, i) => {
    const ring = tor(r, 0.012, glow(i === 1 ? 0xf2c46a : CYAN, 2.5), 96);
    at(ring, [0, 2.2, 0], [Math.PI / 2 + i * 0.35, i * 0.6, 0]);
    rings.push(ring);
    g.add(ring);
  });
  // review-board nodes (amber)
  const board: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const m = sph(0.07, glow(0xffb347, 3), 12);
    board.push(m);
    g.add(m);
  }
  // pedestal
  g.add(at(cyl(0.9, 1.2, 0.25, M.graphite(), 48), [0, 0.12, 0]));
  g.add(at(tor(1.0, 0.02, glow(CYAN, 3), 64), [0, 0.26, 0], [Math.PI / 2, 0, 0]));
  g.add(at(cyl(0.3, 0.9, 1.0, additive(CYAN, 0.12), 32, true), [0, 0.75, 0]));
  onUpdate(g, (t, dt) => {
    core.rotation.y += dt * 0.15;
    shell.rotation.x += dt * 0.1;
    rings.forEach((r, i) => (r.rotation.z += dt * (0.2 + i * 0.12) * (i % 2 ? -1 : 1)));
    board.forEach((b, i) => {
      const a = t * 0.3 + (i / 5) * Math.PI * 2;
      b.position.set(Math.cos(a) * 2.15, 2.2 + Math.sin(a * 2) * 0.15, Math.sin(a) * 2.15);
    });
    pulseState.forEach((p, i) => {
      p.t += dt * 1.6;
      if (p.t > 1) { p.t = 0; p.s = Math.floor(rr(0, seg.length / 6)); }
      const o = p.s * 6;
      pulsePos[i * 3] = seg[o] + (seg[o + 3] - seg[o]) * p.t;
      pulsePos[i * 3 + 1] = seg[o + 1] + (seg[o + 4] - seg[o + 1]) * p.t;
      pulsePos[i * 3 + 2] = seg[o + 2] + (seg[o + 5] - seg[o + 2]) * p.t;
    });
    pulseGeo.attributes.position.needsUpdate = true;
    (core.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material.emissiveIntensity = 1.2 + Math.sin(t * 2) * 0.4;
  });
  return g;
};

/* ───────────── Humanoid care robot ───────────── */
const humanoid: Builder = () => {
  const g = new THREE.Group();
  const W = M.pearl(), D = M.graphite(), J = glow(CYAN, 2.2);
  const cap = (r: number, l: number, m: THREE.Material) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m);
  const body = new THREE.Group();
  // legs
  for (const x of [-0.13, 0.13]) {
    body.add(at(cap(0.075, 0.38, W), [x, 0.75, 0]));
    body.add(at(sph(0.07, J, 12), [x, 0.5, 0.01]));
    body.add(at(cap(0.065, 0.36, D), [x, 0.27, 0]));
    body.add(at(box(0.13, 0.06, 0.24, W), [x, 0.03, 0.04]));
  }
  // pelvis + torso
  body.add(at(box(0.36, 0.14, 0.2, D), [0, 1.02, 0]));
  body.add(at(cap(0.2, 0.26, W), [0, 1.32, 0], [0, 0, 0], [1.05, 1, 0.7]));
  body.add(at(cyl(0.07, 0.07, 0.02, J, 24), [0, 1.36, 0.14], [Math.PI / 2, 0, 0]));
  body.add(at(cyl(0.05, 0.06, 0.1, D, 16), [0, 1.62, 0]));
  // head
  const head = new THREE.Group();
  head.add(at(sph(0.15, W, 32), [0, 0, 0], [0, 0, 0], [0.92, 1.05, 1]));
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.152, 32, 12, -0.9, 1.8, 1.2, 0.55), new THREE.MeshStandardMaterial({ color: 0x050a12, emissive: 0x58c8ff, emissiveIntensity: 1.8, roughness: 0.1, side: THREE.DoubleSide }));
  at(visor, [0, 0, 0], [0, 0, 0], [0.93, 1.06, 1.02]);
  visor.rotation.y = Math.PI / 2 - Math.PI / 2;
  head.add(visor);
  at(head, [0, 1.8, 0]);
  body.add(head);
  // arms
  const arms: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.add(sph(0.075, J, 12));
    arm.add(at(cap(0.06, 0.26, W), [0, -0.2, 0]));
    arm.add(at(sph(0.055, J, 10), [0, -0.38, 0]));
    arm.add(at(cap(0.05, 0.24, D), [0, -0.56, 0.02]));
    arm.add(at(box(0.07, 0.11, 0.04, W), [0, -0.76, 0.03]));
    at(arm, [s * 0.27, 1.5, 0]);
    arms.push(arm);
    body.add(arm);
  }
  g.add(body);
  onUpdate(g, (t) => {
    head.rotation.y = Math.sin(t * 0.6) * 0.5;
    head.rotation.x = Math.sin(t * 0.9) * 0.06;
    arms[0].rotation.x = Math.sin(t * 1.2) * 0.15;
    arms[1].rotation.x = -0.9 + Math.sin(t * 1.4) * 0.25; // waving / offering hand
    arms[1].rotation.z = 0.25;
    body.position.y = Math.sin(t * 2) * 0.005;
    const listening = Math.sin(t * 0.35) > 0;
    (visor.material as THREE.MeshStandardMaterial).emissive.setHex(listening ? 0xffb347 : 0x58c8ff);
  });
  return g;
};

/* ───────────── Smart city hologram ───────────── */
const smartCity: Builder = () => {
  const g = new THREE.Group();
  g.add(at(cyl(1.2, 1.3, 0.12, M.graphite(), 64), [0, 0.06, 0]));
  g.add(at(tor(1.2, 0.015, glow(CYAN, 3), 96), [0, 0.13, 0], [Math.PI / 2, 0, 0]));
  const city = new THREE.Group();
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  bGeo.translate(0, 0.5, 0);
  const n = 170;
  const blocks = new THREE.InstancedMesh(bGeo, holo(0x58c8ff, 0.32), n);
  const edges = new THREE.InstancedMesh(bGeo, new THREE.MeshBasicMaterial({ color: 0x9fe8ff, wireframe: true, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, toneMapped: false }), n);
  const d = new THREE.Object3D();
  let k = 0;
  while (k < n) {
    const x = rr(-1, 1), z = rr(-1, 1);
    const r = Math.hypot(x, z);
    if (r > 1.05 || (Math.abs(x) < 0.06 || Math.abs(z) < 0.06)) continue;
    const h = 0.05 + Math.pow(1 - r, 2) * rr(0.2, 1.1);
    d.position.set(x, 0.14, z);
    d.scale.set(rr(0.05, 0.11), h, rr(0.05, 0.11));
    d.updateMatrix();
    blocks.setMatrixAt(k, d.matrix);
    edges.setMatrixAt(k, d.matrix);
    k++;
  }
  city.add(blocks, edges);
  // parks
  for (let i = 0; i < 8; i++) city.add(at(new THREE.Mesh(new THREE.CircleGeometry(rr(0.06, 0.12), 20), holo(0x5dff9e, 0.45)), [rr(-0.8, 0.8), 0.145, rr(-0.8, 0.8)], [-Math.PI / 2, 0, 0]));
  // ring roads + traffic
  const roads = [0.45, 0.8];
  roads.forEach((r) => city.add(at(tor(r, 0.006, holo(0xffffff, 0.5), 80), [0, 0.15, 0], [Math.PI / 2, 0, 0])));
  const T = 60;
  const tp = new Float32Array(T * 3);
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
  const traffic = new THREE.Points(tg, new THREE.PointsMaterial({ color: 0xffe28a, size: 0.035, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  city.add(traffic);
  const tstate = Array.from({ length: T }, (_, i) => ({ r: roads[i % 2], a: rr(0, Math.PI * 2), s: rr(0.15, 0.4) * (i % 3 ? 1 : -1), h: 0.16 + (i % 4 === 0 ? rr(0.3, 0.6) : 0) }));
  g.add(city);
  // projection beam
  g.add(at(cyl(1.15, 1.15, 1.4, additive(CYAN, 0.05), 64, true), [0, 0.82, 0]));
  onUpdate(g, (t, dt) => {
    city.rotation.y += dt * 0.05;
    tstate.forEach((s, i) => {
      s.a += s.s * dt;
      tp[i * 3] = Math.cos(s.a) * s.r;
      tp[i * 3 + 1] = s.h;
      tp[i * 3 + 2] = Math.sin(s.a) * s.r;
    });
    tg.attributes.position.needsUpdate = true;
    (blocks.material as THREE.MeshBasicMaterial).opacity = 0.28 + Math.sin(t * 3) * 0.04;
  });
  return g;
};

/* ───────────── Hyperloop capsule ───────────── */
const hyperloop: Builder = () => {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const tt = i / 24;
    const r = 0.42 * Math.pow(Math.sin(Math.PI * Math.min(1, tt * 1.15)), 0.45);
    pts.push(new THREE.Vector2(Math.max(r, 0.001), tt * 3.2 - 1.6));
  }
  const capsule = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), M.silver());
  shell.rotation.z = Math.PI / 2;
  capsule.add(shell);
  capsule.add(at(box(2.0, 0.08, 0.84, glow(CYAN, 2.5)), [0.05, 0.1, 0]));
  capsule.add(at(box(1.6, 0.05, 0.86, M.blackGloss()), [0.05, 0.2, 0]));
  capsule.add(at(box(2.6, 0.03, 0.5, glow(BLUE, 3)), [0, -0.38, 0]));
  at(capsule, [0, 0.75, 0]);
  g.add(capsule);
  // transparent tube section
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 4.2, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.1, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  at(tube, [0, 0.75, 0], [0, 0, Math.PI / 2]);
  g.add(tube);
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const r = tor(0.71, 0.02, new THREE.MeshStandardMaterial({ color: 0, emissive: CYAN, emissiveIntensity: 2 }), 48);
    at(r, [-2.1 + i * 0.7, 0.75, 0], [0, Math.PI / 2, 0]);
    rings.push(r);
    g.add(r);
  }
  g.add(at(box(4.2, 0.05, 0.3, M.graphite()), [0, 0.06, 0]));
  for (const x of [-1.6, 1.6]) g.add(at(box(0.2, 0.06, 0.2, M.graphite()), [x, 0.03, 0]));
  onUpdate(g, (t) => {
    capsule.position.y = 0.75 + Math.sin(t * 2.2) * 0.015;
    rings.forEach((r, i) => ((r.material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + Math.max(0, Math.sin(t * 4 - i * 0.9)) * 3));
  });
  return g;
};

/* ───────────── eVTOL air taxi ───────────── */
const airTaxi: Builder = () => {
  const g = new THREE.Group();
  const craft = new THREE.Group();
  craft.add(at(sph(0.6, M.pearl(), 40), [0, 0, 0], [0, 0, 0], [1.5, 0.75, 0.85]));
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.61, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2.4), new THREE.MeshPhysicalMaterial({ color: 0x0b1626, metalness: 0.3, roughness: 0.05, clearcoat: 1 }));
  at(canopy, [0.15, 0.04, 0], [0, 0, -0.5], [1.3, 0.8, 0.86]);
  craft.add(canopy);
  craft.add(at(box(1.6, 0.03, 0.04, glow(CYAN, 3)), [0, -0.1, 0.5]));
  craft.add(at(box(1.6, 0.03, 0.04, glow(CYAN, 3)), [0, -0.1, -0.5]));
  // arms + rotors
  const rotors: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const end = v(Math.cos(a) * 1.45, 0.18, Math.sin(a) * 1.1);
    craft.add(rod(v(0, 0.1, 0), end, 0.035, M.graphite()));
    craft.add(at(cyl(0.08, 0.08, 0.12, M.graphite(), 16), end.toArray() as [number, number, number]));
    craft.add(at(tor(0.42, 0.015, glow(CYAN, 2), 48), [end.x, end.y + 0.08, end.z], [Math.PI / 2, 0, 0]));
    const rotor = new THREE.Group();
    for (let b = 0; b < 3; b++) rotor.add(at(box(0.4, 0.012, 0.06, M.silver()), [0, 0, 0], [0, (b / 3) * Math.PI * 2, 0]).translateX(0.18));
    rotor.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), additive(0xbfe6ff, 0.08)), [0, 0, 0], [-Math.PI / 2, 0, 0]));
    at(rotor, [end.x, end.y + 0.08, end.z]);
    rotors.push(rotor);
    craft.add(rotor);
  }
  // skids
  for (const z of [0.35, -0.35]) {
    craft.add(at(cyl(0.025, 0.025, 1.4, M.graphite(), 8), [0, -0.62, z], [0, 0, Math.PI / 2]));
    craft.add(rod(v(0.35, -0.62, z), v(0.25, -0.3, z * 0.8), 0.02, M.graphite()));
    craft.add(rod(v(-0.35, -0.62, z), v(-0.25, -0.3, z * 0.8), 0.02, M.graphite()));
  }
  at(craft, [0, 1.0, 0]);
  g.add(craft);
  // landing pad
  g.add(at(cyl(1.6, 1.6, 0.04, M.graphite(), 64), [0, 0.02, 0]));
  g.add(at(new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), holo(0xf2c46a, 0.7)), [0, 0.045, 0], [-Math.PI / 2, 0, 0]));
  onUpdate(g, (t, dt) => {
    rotors.forEach((r, i) => (r.rotation.y += dt * (i % 2 ? 22 : -22)));
    craft.position.y = 1.0 + Math.sin(t * 1.3) * 0.12;
    craft.rotation.z = Math.sin(t * 0.9) * 0.03;
  });
  return g;
};

/* ───────────── Medical nanobots ───────────── */
const nanobots: Builder = () => {
  const g = new THREE.Group();
  const R = 1.0;
  g.add(at(sph(R, new THREE.MeshPhysicalMaterial({ color: 0xffd6d6, transparent: true, opacity: 0.1, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), 48), [0, R + 0.1, 0]));
  g.add(at(tor(R, 0.015, glow(0xff6a6a, 2), 80), [0, R + 0.1, 0], [Math.PI / 2, 0, 0]));
  const inner = new THREE.Group();
  at(inner, [0, R + 0.1, 0]);
  g.add(inner);
  const rbcGeo = new THREE.TorusGeometry(0.1, 0.055, 12, 24);
  const rbcMat = new THREE.MeshStandardMaterial({ color: 0xc0262e, roughness: 0.45, emissive: 0x400000 });
  const cells = Array.from({ length: 26 }, () => {
    const m = new THREE.Mesh(rbcGeo, rbcMat);
    const p = v(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(rr(0, 0.8));
    m.position.copy(p);
    m.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3));
    m.userData.vel = v(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(0.08);
    inner.add(m);
    return m;
  });
  // cancer cell
  const cancer = sph(0.2, new THREE.MeshStandardMaterial({ color: 0x8a4aa8, roughness: 0.8, emissive: 0x200830, flatShading: true }), 10);
  (cancer.geometry as THREE.BufferGeometry).computeVertexNormals();
  at(cancer, [0.35, -0.2, 0.2]);
  inner.add(cancer);
  // nanobots
  const bots = Array.from({ length: 7 }, (_, i) => {
    const b = new THREE.Group();
    b.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), M.chrome()));
    b.add(sph(0.022, glow(CYAN, 4), 8));
    for (let k = 0; k < 4; k++) b.add(at(cyl(0.004, 0.004, 0.08, M.steel(), 4), [0, -0.04, 0], [Math.cos(k) * 0.6, 0, Math.sin(k) * 0.6]));
    b.userData.phase = i;
    inner.add(b);
    return b;
  });
  g.add(at(cyl(0.6, 0.75, 0.1, M.graphite(), 48), [0, 0.05, 0]));
  onUpdate(g, (t, dt) => {
    cells.forEach((c) => {
      c.position.addScaledVector(c.userData.vel, dt);
      if (c.position.length() > 0.85) c.userData.vel.negate();
      c.rotation.x += dt * 0.3;
    });
    bots.forEach((b, i) => {
      const a = t * 0.8 + i;
      const target = cancer.position.clone().add(v(Math.cos(a) * 0.32, Math.sin(a * 1.3) * 0.25, Math.sin(a) * 0.32));
      b.position.lerp(target, 0.03);
      b.rotation.y += dt * 3;
    });
    cancer.scale.setScalar(0.85 + Math.sin(t * 0.5) * 0.1);
  });
  return g;
};

/* ───────────── Bioprinter ───────────── */
const bioprinter: Builder = () => {
  const g = new THREE.Group();
  g.add(at(box(1.6, 0.12, 1.2, M.pearl()), [0, 0.06, 0]));
  for (const x of [-0.72, 0.72]) for (const z of [-0.5, 0.5]) g.add(at(cyl(0.03, 0.03, 1.7, M.silver(), 10), [x, 0.95, z]));
  g.add(at(box(1.6, 0.06, 1.2, M.pearl()), [0, 1.82, 0]));
  // glass enclosure
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd8f2ff, transparent: true, opacity: 0.08, roughness: 0.02, side: THREE.DoubleSide, depthWrite: false });
  g.add(at(box(1.44, 1.66, 1.0, glass), [0, 0.95, 0]));
  // build plate
  g.add(at(cyl(0.35, 0.35, 0.03, M.silver(), 40), [0, 0.14, 0]));
  // heart made of spheres (stylised) with clipping
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.2);
  const heartM = new THREE.MeshStandardMaterial({ color: 0xc8424a, roughness: 0.55, emissive: 0x300508, clippingPlanes: [clip], clipShadows: true, side: THREE.DoubleSide });
  const vesselM = new THREE.MeshStandardMaterial({ color: 0x8a2030, roughness: 0.5, clippingPlanes: [clip] });
  const heart = new THREE.Group();
  heart.add(at(sph(0.22, heartM, 32), [-0.08, 0.42, 0], [0, 0, 0.3], [1, 1.2, 0.9]));
  heart.add(at(sph(0.2, heartM, 32), [0.1, 0.4, 0.02], [0, 0, -0.3], [1, 1.15, 0.9]));
  heart.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 32), heartM), [0.02, 0.18, 0], [Math.PI, 0, 0.15]));
  heart.add(at(cyl(0.05, 0.06, 0.25, vesselM, 16), [-0.02, 0.68, 0], [0, 0, 0.3]));
  heart.add(at(tor(0.08, 0.035, vesselM, 24, Math.PI), [0.05, 0.72, 0], [0, 0, 0]));
  heart.add(at(cyl(0.04, 0.045, 0.2, vesselM, 16), [0.14, 0.64, 0.04], [0, 0, -0.2]));
  at(heart, [0, 0.1, 0]);
  g.add(heart);
  // gantry + printhead
  const gantry = new THREE.Group();
  gantry.add(at(box(1.44, 0.05, 0.06, M.silver()), [0, 0, 0]));
  const head = new THREE.Group();
  head.add(at(box(0.1, 0.16, 0.1, M.pearl()), [0, -0.05, 0]));
  head.add(at(cyl(0.012, 0.004, 0.08, M.steel(), 8), [0, -0.17, 0]));
  const nozzle = at(sph(0.015, glow(0xff5a6a, 4), 8), [0, -0.21, 0]);
  head.add(nozzle);
  gantry.add(head);
  g.add(gantry);
  // layer-scan laser
  const laser = at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), additive(0xff4a6a, 0.18)), [0, 0.3, 0], [-Math.PI / 2, 0, 0]);
  g.add(laser);
  onUpdate(g, (t) => {
    const cycle = (t % 14) / 14;
    const h = 0.1 + Math.min(cycle / 0.85, 1) * 0.85;
    clip.constant = h;
    gantry.position.set(0, h + 0.22, Math.sin(t * 3.1) * 0.25);
    head.position.x = Math.sin(t * 4.3) * 0.25;
    laser.position.y = h;
    (laser.material as THREE.MeshBasicMaterial).opacity = cycle < 0.85 ? 0.18 : 0;
  });
  g.userData.needsClipping = true;
  return g;
};

/* ───────────── Fusion tokamak ───────────── */
const fusion: Builder = () => {
  const g = new THREE.Group();
  // vacuum vessel cutaway (3/4 torus)
  g.add(at(tor(1.0, 0.42, new THREE.MeshStandardMaterial({ color: 0xaab4c4, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), 64, Math.PI * 1.5), [0, 1.0, 0], [Math.PI / 2, 0, Math.PI * 0.25]));
  // toroidal field coils
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    if (a > Math.PI * 1.75 || a < Math.PI * 0.25) continue;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 24), new THREE.MeshStandardMaterial({ color: 0xc2702e, metalness: 1, roughness: 0.35 }));
    coil.scale.set(1, 1.25, 1);
    coil.position.set(Math.cos(a) * 1.0, 1.0, Math.sin(a) * 1.0);
    coil.rotation.y = -a;
    g.add(coil);
  }
  // plasma ring
  const plasma = tor(1.0, 0.2, new THREE.MeshBasicMaterial({ color: 0xff5ad8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, toneMapped: false }), 96);
  at(plasma, [0, 1.0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8]);
  g.add(plasma);
  const plasmaCore = tor(1.0, 0.09, glow(0xffd0f4, 6), 96);
  at(plasmaCore, [0, 1.0, 0], [Math.PI / 2, 0, 0]);
  g.add(plasmaCore);
  // central solenoid
  g.add(at(cyl(0.3, 0.3, 1.6, M.copper(), 32), [0, 1.0, 0]));
  for (let i = 0; i < 6; i++) g.add(at(tor(0.31, 0.02, glow(CYAN, 2), 32), [0, 0.35 + i * 0.26, 0], [Math.PI / 2, 0, 0]));
  // base
  g.add(at(cyl(1.6, 1.8, 0.2, M.graphite(), 64), [0, 0.1, 0]));
  onUpdate(g, (t) => {
    plasma.rotation.z = t * 2;
    (plasma.material as THREE.MeshBasicMaterial).opacity = 0.6 + Math.sin(t * 7) * 0.15 + Math.sin(t * 13) * 0.08;
    plasma.scale.set(1 + Math.sin(t * 3) * 0.01, 1, 0.8 + Math.sin(t * 5) * 0.08);
  });
  return g;
};

/* ───────────── Quantum computer ───────────── */
const quantum: Builder = () => {
  const g = new THREE.Group();
  const chand = new THREE.Group();
  const radii = [0.7, 0.58, 0.46, 0.36, 0.26];
  radii.forEach((r, i) => {
    chand.add(at(cyl(r, r, 0.04, M.gold(), 48), [0, -i * 0.42, 0]));
    // rods between plates
    if (i < radii.length - 1) for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + i * 0.3;
      chand.add(at(cyl(0.018, 0.018, 0.42, M.gold(), 8), [Math.cos(a) * radii[i + 1] * 0.8, -i * 0.42 - 0.21, Math.sin(a) * radii[i + 1] * 0.8]));
    }
  });
  // coax cables spiralling
  for (let k = 0; k < 10; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const tt = i / 20;
      const r = 0.55 - tt * 0.35;
      const a = k * 0.63 + tt * 2.2;
      pts.push(v(Math.cos(a) * r, -tt * 1.7, Math.sin(a) * r));
    }
    chand.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.01, 5), M.copper()));
  }
  // qubit chip
  const chip = at(box(0.18, 0.02, 0.18, glow(0x7a6bff, 3)), [0, -1.85, 0]);
  chand.add(chip);
  const qubits: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const q = sph(0.018, glow(0xffffff, 4), 8);
    at(q, [-0.05 + (i % 3) * 0.05, -1.87, -0.05 + Math.floor(i / 3) * 0.05]);
    qubits.push(q);
    chand.add(q);
  }
  at(chand, [0, 2.6, 0]);
  g.add(chand);
  g.add(at(cyl(0.03, 0.03, 0.6, M.silver(), 8), [0, 2.9, 0]));
  // cold glow halo
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), additive(0x6a8cff, 0.15)), [0, 0.75, 0]));
  g.add(at(cyl(0.9, 1.0, 0.12, M.graphite(), 48), [0, 0.06, 0]));
  // superposition orbits (Bloch-sphere style)
  const bloch = new THREE.Group();
  bloch.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8fb0ff, wireframe: true, transparent: true, opacity: 0.25, toneMapped: false })));
  const arrow = rod(v(0, 0, 0), v(0, 0.3, 0), 0.008, glow(0xf2c46a, 4));
  bloch.add(arrow);
  at(bloch, [0, 0.75, 0]);
  g.add(bloch);
  onUpdate(g, (t) => {
    chand.rotation.y = t * 0.1;
    qubits.forEach((q, i) => q.scale.setScalar(0.6 + Math.abs(Math.sin(t * 3 + i * 1.7)) * 0.8));
    bloch.rotation.set(Math.sin(t * 0.7) * 1.2, t, Math.cos(t * 0.5) * 0.8);
  });
  return g;
};

/* ───────────── Mars base ───────────── */
const marsBase: Builder = () => {
  const g = new THREE.Group();
  const geo = new THREE.CircleGeometry(1.8, 64, 0, Math.PI * 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const r = Math.hypot(x, y);
    pos.setZ(i, (Math.sin(x * 4) * Math.cos(y * 3) * 0.03 + Math.sin(x * 11 + y * 7) * 0.01) * (1 - r / 1.8));
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.95 }));
  at(ground, [0, 0.12, 0], [-Math.PI / 2, 0, 0]);
  g.add(ground);
  g.add(at(cyl(1.8, 1.85, 0.12, M.graphite(), 64), [0, 0.06, 0]));
  const domeGlass = new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const domes: [number, number, number][] = [[0, 0, 0.55], [0.85, 0.25, 0.35], [-0.75, 0.35, 0.4], [0.1, -0.85, 0.3]];
  domes.forEach(([x, z, r]) => {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeGlass), [x, 0.13, z]));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(r * 1.01, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.25 })), [x, 0.13, z]));
    g.add(at(tor(r, 0.02, M.silver(), 40), [x, 0.14, z], [Math.PI / 2, 0, 0]));
    g.add(at(sph(r * 0.4, glow(r > 0.5 ? 0x7dff9a : 0xffd38a, 1.2), 16), [x, 0.13, z], [0, 0, 0], [1, 0.4, 1]));
  });
  // tunnels
  for (const [x, z] of [[0.85, 0.25], [-0.75, 0.35], [0.1, -0.85]] as const) g.add(rod(v(0, 0.2, 0), v(x, 0.2, z), 0.06, M.silver(), 12));
  // solar arrays
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    p.add(at(box(0.5, 0.01, 0.25, new THREE.MeshStandardMaterial({ color: 0x14244a, metalness: 0.8, roughness: 0.2, emissive: 0x0a1430 })), [0, 0.2, 0], [0.6, 0, 0]));
    p.add(at(cyl(0.01, 0.01, 0.2, M.silver(), 6), [0, 0.1, 0]));
    at(p, [-1.2 + i * 0.32, 0.12, -1.0 + (i % 2) * 0.1]);
    g.add(p);
  }
  // rocket
  const rocket = new THREE.Group();
  rocket.add(at(cyl(0.09, 0.11, 1.0, M.silver(), 24), [0, 0.5, 0]));
  rocket.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 24), M.silver()), [0, 1.15, 0]));
  for (let i = 0; i < 3; i++) rocket.add(at(box(0.02, 0.2, 0.12, M.graphite()), [Math.cos(i * 2.1) * 0.1, 0.1, Math.sin(i * 2.1) * 0.1], [0, -i * 2.1, 0]));
  rocket.add(at(sph(0.02, glow(0xff5a3a, 4), 8), [0, 0.95, 0.09]));
  at(rocket, [1.25, 0.12, -0.6]);
  g.add(rocket);
  // rover
  const rover = new THREE.Group();
  rover.add(at(box(0.18, 0.06, 0.12, M.pearl()), [0, 0.07, 0]));
  for (const [x, z] of [[-0.07, 0.07], [0.07, 0.07], [-0.07, -0.07], [0.07, -0.07]] as const) rover.add(at(cyl(0.03, 0.03, 0.02, M.graphite(), 12), [x, 0.03, z], [Math.PI / 2, 0, 0]));
  rover.add(at(cyl(0.005, 0.005, 0.1, M.silver(), 4), [0.05, 0.14, 0]));
  g.add(rover);
  onUpdate(g, (t) => {
    const a = t * 0.25;
    rover.position.set(Math.cos(a) * 1.35, 0.12, Math.sin(a) * 1.35);
    rover.rotation.y = -a;
  });
  return g;
};

export const FUTURE_MODELS: Record<string, Builder> = {
  'ai-core': aiCore,
  humanoid,
  'smart-city': smartCity,
  hyperloop,
  'air-taxi': airTaxi,
  nanobots,
  bioprinter,
  fusion,
  quantum,
  'mars-base': marsBase,
};
