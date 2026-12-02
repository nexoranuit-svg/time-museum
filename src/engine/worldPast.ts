import * as THREE from 'three';
import type { Lang } from '../content/types';
import { exhibitsOf, hallsOf } from '../content';
import { STRINGS } from '../i18n/strings';
import {
  M, at, box, cyl, tor, floorTex, plasterTex, cofferTex, coneTex, radialTex, labelMesh, fit, glow, additive,
  circuitTex, FONTS, marbleTex,
} from './kit';
import { PAST_MODELS } from './models/past';
import { drawQR, exhibitUrl } from '../qr';
import type { ExhibitSlot, PortalControl, World } from './world';
import { vortexMaterial, floatingDust } from './world';

const HALL_LEN = 20;
const HW = 8; // half width of gallery
const H = 10;
const N_HALLS = 5;
const END = -HALL_LEN * N_HALLS; // -100
const CH_HW = 11; // portal chamber half width
const CH_END = END - 22; // -122
const CH_H = 14;

type Kind = 'case' | 'tall' | 'low' | 'suspend';
interface Place { x: number; z: number; size: number; kind: Kind; ry?: number; y?: number }

/** Placement of every exhibit, relative to its hall's starting z. */
const PLACES: Record<string, Place> = {
  'difference-engine': { x: -4.2, z: -5, size: 1.7, kind: 'low' },
  eniac: { x: 4.4, z: -10, size: 3.6, kind: 'low' },
  'personal-computer': { x: -4.2, z: -15, size: 1.15, kind: 'tall' },
  'printing-press': { x: -4.2, z: -5, size: 2.4, kind: 'low' },
  telegraph: { x: 4.2, z: -10, size: 1.0, kind: 'case' },
  telephone: { x: -4.2, z: -15, size: 0.8, kind: 'case' },
  'rocket-locomotive': { x: -4.4, z: -6, size: 3.6, kind: 'low' },
  'wright-flyer': { x: 0, z: -10, size: 6.5, kind: 'suspend', y: 5.6 },
  'benz-motorwagen': { x: 4.4, z: -14, size: 2.8, kind: 'low' },
  microscope: { x: -4.2, z: -5, size: 0.95, kind: 'case' },
  penicillin: { x: 4.2, z: -10, size: 0.85, kind: 'case' },
  dna: { x: -4.2, z: -15, size: 1.5, kind: 'tall' },
  'galileo-telescope': { x: -4.2, z: -5, size: 1.6, kind: 'tall' },
  sputnik: { x: 4.2, z: -10, size: 2.0, kind: 'suspend', y: 3.2 },
  'lunar-module': { x: -4.4, z: -15, size: 3.4, kind: 'low' },
};

function archWallGeometry(w: number, h: number, ow: number, oh: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  const hole = new THREE.Path();
  const r = ow / 2;
  hole.moveTo(-r, 0);
  hole.lineTo(-r, oh - r);
  hole.absarc(0, oh - r, r, Math.PI, 0, true);
  hole.lineTo(r, 0);
  hole.closePath();
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 32 });
  g.translate(0, 0, -depth / 2);
  return g;
}

function archShape(r: number, oh: number, side: 1 | -1) {
  // half of an arched opening (left or right), x from 0 to side*r
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(side * r, 0);
  s.lineTo(side * r, oh - r);
  if (side === 1) s.absarc(0, oh - r, r, 0, Math.PI / 2, false);
  else s.absarc(0, oh - r, r, Math.PI, Math.PI / 2, true);
  s.lineTo(0, 0);
  return s;
}

export function buildPast(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120c08);
  scene.fog = new THREE.Fog(0x1a120c, 28, 95);
  const updaters: ((t: number, dt: number) => void)[] = [];
  const langUpdaters: ((l: Lang) => void)[] = [];
  const colliders: [number, number, number][] = [];

  /* ───── lights ───── */
  scene.add(new THREE.HemisphereLight(0xffe2b8, 0x2a1a10, 0.3));
  const sun = new THREE.DirectionalLight(0xffd9a0, 0.35);
  sun.position.set(4, 10, 3);
  scene.add(sun);
  for (let i = 0; i <= N_HALLS; i++) {
    const l = new THREE.PointLight(0xffb870, 18, 24, 1.6);
    l.position.set(0, 7.5, 4 - i * HALL_LEN - (i ? 6 : 0));
    scene.add(l);
  }

  /* ───── floor ───── */
  const fl = floorTex().clone();
  fl.needsUpdate = true;
  fl.repeat.set(4, (10 - END) / 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, 10 - END), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.16, metalness: 0.05 }));
  at(floor, [0, 0, (10 + END) / 2], [-Math.PI / 2, 0, 0]);
  scene.add(floor);
  // central runner with brass edges
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 10 - END), new THREE.MeshStandardMaterial({ color: 0x5a1a16, roughness: 0.95 })), [0, 0.008, (10 + END) / 2], [-Math.PI / 2, 0, 0]));
  for (const x of [-1.15, 1.15]) scene.add(at(box(0.08, 0.02, 10 - END, M.brass()), [x, 0.01, (10 + END) / 2]));

  /* ───── walls ───── */
  const wt = plasterTex().clone();
  wt.needsUpdate = true;
  wt.repeat.set((10 - END) / 4, 2);
  const wallMat = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.85 });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(10 - END, H), wallMat);
    at(wall, [s * HW, H / 2, (10 + END) / 2], [0, -s * Math.PI / 2, 0]);
    scene.add(wall);
    scene.add(at(box(0.25, 1.3, 10 - END, M.darkWood()), [s * (HW - 0.12), 0.65, (10 + END) / 2]));
    scene.add(at(box(0.3, 0.08, 10 - END, M.gold()), [s * (HW - 0.14), 1.34, (10 + END) / 2]));
    scene.add(at(box(0.7, 0.6, 10 - END, M.marble()), [s * (HW - 0.3), H - 0.3, (10 + END) / 2]));
    scene.add(at(box(0.75, 0.06, 10 - END, M.gold()), [s * (HW - 0.35), H - 0.65, (10 + END) / 2]));
  }
  // pilasters (instanced)
  const pilZ: number[] = [];
  for (let z = 7.5; z > END; z -= 5) if (Math.abs(z % HALL_LEN) > 0.6) pilZ.push(z);
  const nP = pilZ.length * 2;
  const shaft = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 8.2, 0.35), M.marble(), nP);
  const cap = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.45, 0.5), M.gold(), nP);
  const base = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.5, 0.5), M.marbleDark(), nP);
  const d = new THREE.Object3D();
  let k = 0;
  for (const z of pilZ)
    for (const s of [-1, 1]) {
      d.position.set(s * (HW - 0.18), 4.6, z); d.updateMatrix(); shaft.setMatrixAt(k, d.matrix);
      d.position.set(s * (HW - 0.25), 8.9, z); d.updateMatrix(); cap.setMatrixAt(k, d.matrix);
      d.position.set(s * (HW - 0.25), 0.25, z); d.updateMatrix(); base.setMatrixAt(k, d.matrix);
      k++;
    }
  scene.add(shaft, cap, base);

  /* ───── ceiling with skylights ───── */
  const ct = cofferTex().clone();
  ct.needsUpdate = true;
  ct.repeat.set(HW, (10 - END) / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, 10 - END), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 }));
  at(ceil, [0, H, (10 + END) / 2], [Math.PI / 2, 0, 0]);
  scene.add(ceil);
  const sky = glow(0xffe0b0, 1.1);
  for (let z = 5; z > END; z -= 10) {
    scene.add(at(box(4, 0.05, 6, sky), [0, H - 0.04, z]));
    scene.add(at(box(4.4, 0.12, 0.2, M.gold()), [0, H - 0.08, z + 3.1]));
    scene.add(at(box(4.4, 0.12, 0.2, M.gold()), [0, H - 0.08, z - 3.1]));
  }

  /* ───── foyer back wall with title ───── */
  scene.add(at(box(HW * 2, H, 0.4, M.marble()), [0, H / 2, 10.2]));
  const title = labelMesh(9, 2.2, 1400);
  at(title.mesh, [0, 6.6, 9.98], [0, Math.PI, 0]);
  scene.add(title.mesh);
  scene.add(at(box(9.6, 2.6, 0.1, M.bronze()), [0, 6.6, 10.02]));
  langUpdaters.push((l) =>
    title.draw({
      rtl: l === 'ar',
      lines: [
        { text: 'TIME MUSEUM', size: 120, color: '#f3d48c', font: FONTS.serif, weight: 700, letterSpacing: 12 },
        { text: STRINGS[l].subtitle.toUpperCase(), size: 44, color: '#e9dcc0', font: FONTS.serif, weight: 400, letterSpacing: 4 },
      ],
    }),
  );

  /* ───── arches between halls ───── */
  const archGeo = archWallGeometry(HW * 2, H, 7, 8.2, 1.4);
  const halls = hallsOf('past');
  for (let i = 0; i <= N_HALLS; i++) {
    const z = -i * HALL_LEN;
    const isChamber = i === N_HALLS;
    scene.add(at(new THREE.Mesh(archGeo, M.marble()), [0, 0, z]));
    scene.add(at(tor(3.5, 0.18, M.gold(), 40, Math.PI), [0, 8.2 - 3.5, z + 0.72]));
    scene.add(at(tor(3.5, 0.18, M.gold(), 40, Math.PI), [0, 8.2 - 3.5, z - 0.72]));
    for (const s of [-1, 1]) for (const dz of [0.72, -0.72]) scene.add(at(box(0.36, 4.7, 0.3, M.gold()), [s * 3.5, 2.35, z + dz]));
    // plaque
    const plaque = labelMesh(6.4, 1.15, 1100);
    at(plaque.mesh, [0, 9.05, z + 0.72]);
    scene.add(plaque.mesh);
    const hall = halls[i];
    langUpdaters.push((l) =>
      plaque.draw({
        rtl: l === 'ar',
        bg: (g, w, h) => {
          g.fillStyle = '#2a1a10';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#d6a64f';
          g.lineWidth = 8;
          g.strokeRect(10, 10, w - 20, h - 20);
        },
        lines: isChamber
          ? [{ text: STRINGS[l].portalOpen.toUpperCase(), size: 74, color: '#9fe8ff', font: FONTS.serif, weight: 700, letterSpacing: 6 }]
          : [
              { text: `${['I', 'II', 'III', 'IV', 'V'][i]} · ${hall.name[l].toUpperCase()}`, size: 66, color: '#f3d48c', font: FONTS.serif, weight: 700, letterSpacing: 4, gap: 4 },
              { text: hall.tagline[l], size: 36, color: '#e9dcc0', font: FONTS.serif, weight: 400 },
            ],
      }),
    );
  }

  /* ───── hanging banners ───── */
  const ranges = ['1822 — 1981', 'c. 1440 — 1876', '1829 — 1903', '1665 — 1953', '1609 — 1969'];
  halls.forEach((hall, i) => {
    for (const s of [-1, 1]) {
      const b = labelMesh(1.6, 4.2, 300);
      at(b.mesh, [s * (HW - 0.4), 6.2, -i * HALL_LEN - 10 + s * 1.5], [0, -s * Math.PI / 2, 0]);
      scene.add(b.mesh);
      scene.add(at(cyl(0.04, 0.04, 1.9, M.gold(), 8), [s * (HW - 0.45), 8.35, -i * HALL_LEN - 10 + s * 1.5], [Math.PI / 2, 0, 0]));
      langUpdaters.push((l) =>
        b.draw({
          rtl: l === 'ar',
          valign: 'top',
          pad: 30,
          bg: (g, w, h) => {
            g.fillStyle = '#6b1a17';
            g.beginPath();
            g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h - 50); g.lineTo(0, h); g.closePath();
            g.fill();
            g.strokeStyle = '#d6a64f';
            g.lineWidth = 6;
            g.strokeRect(14, 14, w - 28, h - 90);
          },
          lines: [
            { text: ['I', 'II', 'III', 'IV', 'V'][i], size: 90, color: '#f3d48c', font: FONTS.serif, weight: 700, gap: 30 },
            { text: hall.name[l], size: 34, color: '#f6ead0', font: FONTS.serif, weight: 700, gap: 24 },
            { text: ranges[i], size: 28, color: '#e0c084', font: FONTS.serif, weight: 400 },
          ],
        }),
      );
    }
    // bench
    const z = -i * HALL_LEN - 10;
    if (hall.id !== 'transport') {
      scene.add(at(box(0.8, 0.1, 2.6, M.leather()), [0, 0.5, z]));
      scene.add(at(box(0.85, 0.06, 2.7, M.darkWood()), [0, 0.43, z]));
      for (const zz of [-1.1, 1.1]) scene.add(at(box(0.7, 0.42, 0.12, M.darkWood()), [0, 0.21, z + zz]));
      colliders.push([0, z, 1.0], [0, z - 0.9, 0.9], [0, z + 0.9, 0.9]);
    }
  });

  /* ───── exhibits ───── */
  const exhibits: ExhibitSlot[] = [];
  const pastEx = exhibitsOf('past');
  for (const ex of pastEx) {
    const hi = halls.findIndex((h) => h.id === ex.hall);
    const p = PLACES[ex.id];
    const z0 = -hi * HALL_LEN;
    const root = new THREE.Group();
    root.position.set(p.x, 0, z0 + p.z);
    const facing = p.x < -0.1 ? Math.PI / 2 : p.x > 0.1 ? -Math.PI / 2 : 0;
    scene.add(root);

    let top = 0;
    let caseH = 0;
    if (p.kind === 'case' || p.kind === 'tall') {
      top = 1.05;
      root.add(at(box(1.3, 0.12, 1.3, M.marbleDark()), [0, 0.06, 0]));
      root.add(at(box(1.05, 0.9, 1.05, M.marble()), [0, 0.57, 0]));
      root.add(at(box(1.25, 0.08, 1.25, M.gold()), [0, 1.03, 0]));
      if (p.kind === 'case') {
        caseH = p.size + 0.4;
        root.add(at(box(1.15, caseH, 1.15, M.glass()), [0, top + caseH / 2, 0]));
        root.add(at(box(1.2, 0.06, 1.2, M.gold()), [0, top + caseH, 0]));
      }
      colliders.push([root.position.x, root.position.z, 1.1]);
    } else if (p.kind === 'low') {
      top = 0.35;
      const w = p.size * 0.95 + 0.6;
      root.add(at(box(w, 0.35, w * 0.8, M.marbleDark()), [0, 0.175, 0]));
      root.add(at(box(w + 0.1, 0.05, w * 0.8 + 0.1, M.gold()), [0, 0.36, 0]));
      // rope barrier posts
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
        root.add(at(cyl(0.04, 0.06, 0.95, M.brass(), 10), [sx * (w / 2 + 0.35), 0.48, sz * (w * 0.4 + 0.35)]));
        root.add(at(cyl(0.07, 0.07, 0.07, M.brass(), 10), [sx * (w / 2 + 0.35), 0.98, sz * (w * 0.4 + 0.35)]));
      }
      colliders.push([root.position.x, root.position.z, w * 0.55 + 0.45]);
    } else {
      root.add(at(cyl(0.7, 0.8, 0.2, M.marbleDark(), 32), [0, 0.1, 0]));
      top = p.y ?? 4;
      colliders.push([root.position.x, root.position.z, 0.9]);
    }

    const model = PAST_MODELS[ex.id]();
    const f = fit(model, p.size);
    const spin = new THREE.Group();
    spin.add(f.wrapper);
    spin.rotation.y = facing + (p.kind === 'low' ? (p.x < 0 ? -0.5 : 0.5) : 0.4);
    if (ex.id === 'wright-flyer') spin.rotation.y = Math.PI / 2 + 0.2;
    spin.position.y = top;
    root.add(spin);
    model.traverse((o) => o.userData.update && updaters.push(o.userData.update));

    if (p.kind === 'suspend') {
      for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        const len = H - top - f.height * 0.5;
        root.add(at(cyl(0.008, 0.008, len, M.steel(), 4), [cx * f.width * 0.3, top + f.height * 0.5 + len / 2, cz * f.depth * 0.3]));
      }
    }

    // fake spotlight cone + floor pool
    const coneH = H - top - 0.2;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, p.size * 0.55 + 0.3, coneH, 32, 1, true), additive(0xffe2b0, 0.07, coneTex()));
    at(cone, [0, top + coneH / 2 + 0.1, 0]);
    root.add(cone);
    root.add(at(cyl(0.2, 0.25, 0.15, M.bronze(), 16), [0, H - 0.1, 0]));
    const pool = at(new THREE.Mesh(new THREE.PlaneGeometry(p.size * 2 + 1.6, p.size * 2 + 1.6), additive(0xffd29a, 0.22, radialTex())), [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
    root.add(pool);
    // highlight ring
    const ringMat = additive(0xffd27a, 0, radialTex('rgba(255,255,255,0)', 'rgba(255,255,255,0)'));
    const ring = at(new THREE.Mesh(new THREE.RingGeometry(p.size * 0.65 + 0.35, p.size * 0.65 + 0.45, 64), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })), [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
    void ringMat;
    root.add(ring);

    // placard (lectern facing the aisle)
    const lect = new THREE.Group();
    lect.add(at(cyl(0.04, 0.05, 1.0, M.bronze(), 10), [0, 0.5, 0]));
    lect.add(at(box(0.72, 0.5, 0.04, M.bronze()), [0, 1.08, 0], [-0.6, 0, 0]));
    const plac = labelMesh(0.66, 0.44, 520, false);
    at(plac.mesh, [0, 1.09, 0.025], [-0.6, 0, 0]);
    lect.add(plac.mesh);
    const side = p.x < -0.1 ? 1 : p.x > 0.1 ? -1 : 1;
    const lectOff = p.kind === 'low' ? p.size * 0.55 + 1.0 : 1.05;
    lect.position.set(side * (p.kind === 'suspend' ? 1.2 : lectOff * 0.95), 0, p.kind === 'suspend' ? 1.6 : 1.2);
    lect.rotation.y = side * Math.PI / 2 - side * 0.6;
    if (p.kind === 'suspend') lect.rotation.y = 0.3;
    root.add(lect);
    const center = new THREE.Vector3(root.position.x, top + f.height / 2, root.position.z);
    langUpdaters.push((l) =>
      plac.draw({
        rtl: l === 'ar',
        pad: 26,
        align: 'start',
        reserve: 150,
        bg: (g, w, h) => {
          g.fillStyle = '#f1e7d2';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#a07c3c';
          g.lineWidth = 6;
          g.strokeRect(8, 8, w - 16, h - 16);
          const q = 130;
          drawQR(g, exhibitUrl('past', ex.id), l === 'ar' ? 22 : w - q - 22, h - q - 22, q, '#2a1a10', '#f1e7d2');
        },
        lines: [
          { text: ex.year, size: 34, color: '#8a5a24', font: FONTS.serif, weight: 700, gap: 6 },
          { text: ex.title[l], size: 40, color: '#2a1a10', font: FONTS.serif, weight: 700, maxLines: 2, gap: 6 },
          { text: ex.place[l], size: 22, color: '#5a4330', weight: 500, maxLines: 2 },
        ],
      }),
    );

    // camera viewpoint: from the aisle, slightly towards the entrance
    const dist = Math.max(2.4, p.size * 1.25 + 1.2);
    const toward = new THREE.Vector3(p.x === 0 ? 0 : -Math.sign(p.x), 0, 0.55).normalize();
    const viewPos = center.clone().addScaledVector(toward, dist);
    viewPos.y = Math.max(1.6, Math.min(center.y + p.size * 0.3, 3.2));
    if (p.kind === 'suspend') {
      viewPos.set(p.x === 0 ? 2.5 : 0.5, 1.7, root.position.z + (p.x === 0 ? 6.5 : 3.5));
    }
    viewPos.x = THREE.MathUtils.clamp(viewPos.x, -HW + 1, HW - 1);

    exhibits.push({
      id: ex.id,
      hall: ex.hall,
      root,
      spin,
      center,
      size: p.size,
      view: { pos: viewPos, look: center.clone() },
      collider: colliders[colliders.length - 1],
      setHighlight(vv) {
        (ring.material as THREE.MeshBasicMaterial).opacity = vv * 0.9;
        (cone.material as THREE.MeshBasicMaterial).opacity = 0.07 + vv * 0.08;
      },
      setLabel: () => {},
    });
  }

  /* ───── portal chamber ───── */
  const chZ = (END + CH_END) / 2;
  const chLen = END - CH_END;
  const chFloorC = document.createElement('canvas');
  chFloorC.width = chFloorC.height = 1024;
  {
    const g = chFloorC.getContext('2d')!;
    const img = marbleTex('dark').image as HTMLCanvasElement;
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) g.drawImage(img, x * 512, y * 512);
    g.strokeStyle = '#d6a64f';
    g.translate(512, 512);
    for (const [r, w] of [[480, 10], [440, 3], [300, 6], [180, 3]] as const) {
      g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    }
    for (let i = 0; i < 24; i++) {
      g.rotate(Math.PI / 12);
      g.lineWidth = i % 2 ? 2 : 5;
      g.beginPath(); g.moveTo(0, i % 2 ? 300 : 180); g.lineTo(0, 440); g.stroke();
    }
    g.fillStyle = '#d6a64f';
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath(); g.moveTo(0, -170); g.lineTo(28, 0); g.lineTo(0, 170); g.lineTo(-28, 0); g.closePath(); g.fill();
    }
  }
  const chTex = new THREE.CanvasTexture(chFloorC);
  chTex.colorSpace = THREE.SRGBColorSpace;
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(CH_HW * 2, chLen), new THREE.MeshStandardMaterial({ map: chTex, roughness: 0.15 })), [0, 0, chZ], [-Math.PI / 2, 0, 0]));
  const chWallM = new THREE.MeshStandardMaterial({ color: 0x2b211b, roughness: 0.6, metalness: 0.2 });
  for (const s of [-1, 1]) {
    scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(chLen, CH_H), chWallM), [s * CH_HW, CH_H / 2, chZ], [0, -s * Math.PI / 2, 0]));
    // fluted columns
    for (let i = 0; i < 4; i++) {
      const z = END - 3 - i * 5;
      scene.add(at(cyl(0.45, 0.5, CH_H - 1, M.marble(), 16), [s * (CH_HW - 0.8), (CH_H - 1) / 2, z]));
      scene.add(at(box(1.3, 0.5, 1.3, M.gold()), [s * (CH_HW - 0.8), CH_H - 0.75, z]));
      // glowing glyph strip — the past meeting the future
      scene.add(at(box(0.06, CH_H - 3, 0.06, glow(0x7fd8ff, 1.6)), [s * (CH_HW - 0.28), CH_H / 2, z]));
    }
  }
  // wall between gallery (8 wide) and chamber (11 wide) – the arch wall covers ±8; fill the extra
  for (const s of [-1, 1]) scene.add(at(box(CH_HW - HW, CH_H, 1.4, M.marble()), [s * (HW + (CH_HW - HW) / 2), CH_H / 2, END]));
  scene.add(at(box(HW * 2, CH_H - H, 1.4, M.marble()), [0, H + (CH_H - H) / 2, END]));
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(CH_HW * 2, chLen), new THREE.MeshStandardMaterial({ color: 0x14100d, roughness: 0.9 })), [0, CH_H, chZ], [Math.PI / 2, 0, 0]));
  // oculus
  scene.add(at(tor(4.5, 0.12, glow(0x7fd8ff, 2.2), 96), [0, CH_H - 0.1, chZ], [Math.PI / 2, 0, 0]));
  scene.add(at(tor(5.0, 0.2, M.gold(), 96), [0, CH_H - 0.15, chZ], [Math.PI / 2, 0, 0]));
  scene.add(at(new THREE.Mesh(new THREE.CircleGeometry(4.4, 64), additive(0x2a5a9a, 0.5)), [0, CH_H - 0.05, chZ], [Math.PI / 2, 0, 0]));
  // back wall
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(CH_HW * 2, CH_H), chWallM), [0, CH_H / 2, CH_END]));
  const pl1 = new THREE.PointLight(0x7fd8ff, 40, 30, 1.4);
  pl1.position.set(0, 6, CH_END + 5);
  scene.add(pl1);
  const pl2 = new THREE.PointLight(0xffc070, 20, 26, 1.5);
  pl2.position.set(0, 9, END - 4);
  scene.add(pl2);

  const portal = buildPastPortal(new THREE.Vector3(0, 0, CH_END + 0.6), pl1);
  scene.add(portal.group);
  updaters.push(portal.control.update);
  langUpdaters.push(portal.control.setLabel);
  colliders.push([0, CH_END + 2.2, 3.6]);

  const dust = floatingDust(500, new THREE.Box3(new THREE.Vector3(-HW, 0.2, END - 20), new THREE.Vector3(HW, 9, 8)), 0xffe2b0, 0.035);
  scene.add(dust.pts);
  updaters.push(dust.update);
  const sparks = floatingDust(260, new THREE.Box3(new THREE.Vector3(-6, 0.2, CH_END + 1), new THREE.Vector3(6, 11, CH_END + 9)), 0x9fe8ff, 0.06);
  scene.add(sparks.pts);
  updaters.push(sparks.update);

  /* ───── navigation data ───── */
  const hallViews = halls.map((h, i) => ({
    id: h.id,
    view: { pos: new THREE.Vector3(0, 1.65, -i * HALL_LEN - 1.6), look: new THREE.Vector3(0, 1.9, -i * HALL_LEN - 14) },
  }));
  hallViews.push({ id: 'portal', view: portal.control.view });

  const world: World = {
    id: 'past',
    scene,
    exhibits,
    halls: hallViews,
    spawn: { pos: new THREE.Vector3(0, 1.65, 7.5), look: new THREE.Vector3(0, 2.2, -10) },
    arrival: { pos: new THREE.Vector3(0, 1.65, CH_END + 9), look: new THREE.Vector3(0, 1.9, -60) },
    portal: portal.control,
    bloom: { strength: 0.32, radius: 0.5, threshold: 0.82 },
    exposure: 0.88,
    collide(p) {
      const inChamber = p.z < END - 0.7;
      const hw = inChamber ? CH_HW - 1.3 : HW - 0.9;
      p.x = THREE.MathUtils.clamp(p.x, -hw, hw);
      p.z = THREE.MathUtils.clamp(p.z, CH_END + 1.8, 9.3);
      // arch walls: only pass through the openings
      for (let i = 0; i <= N_HALLS; i++) {
        const z = -i * HALL_LEN;
        if (Math.abs(p.z - z) < 1.0 && Math.abs(p.x) > 3.0) {
          p.x = THREE.MathUtils.clamp(p.x, -3.0, 3.0);
        }
      }
      for (const [cx, cz, r] of colliders) {
        const dx = p.x - cx, dz = p.z - cz;
        const dd = Math.hypot(dx, dz);
        if (dd < r && dd > 1e-4) {
          p.x = cx + (dx / dd) * r;
          p.z = cz + (dz / dd) * r;
        }
      }
    },
    hallAt(p) {
      if (p.z < END) return 'portal';
      const i = Math.min(N_HALLS - 1, Math.max(0, Math.floor(-p.z / HALL_LEN)));
      return halls[i].id;
    },
    update(t, dt) {
      for (const u of updaters) u(t, dt);
    },
    setLang(l) {
      for (const u of langUpdaters) u(l);
    },
  };
  return world;
}

/* ═══════════════════ The Time Portal door ═══════════════════ */
function buildPastPortal(base: THREE.Vector3, light: THREE.PointLight) {
  const group = new THREE.Group();
  group.position.copy(base);
  const OW = 6.2, OH = 8.6, R = OW / 2;

  // stepped approach
  for (let i = 0; i < 3; i++) group.add(at(box(10 - i * 1.2, 0.18, 3.4 - i * 0.8, M.marbleDark()), [0, 0.09 + i * 0.18, 1.7 - i * 0.4]));
  const sY = 0.54;

  // massive frame
  const frameShape = new THREE.Shape();
  frameShape.moveTo(-6, 0); frameShape.lineTo(6, 0); frameShape.lineTo(6, 7.5);
  frameShape.absarc(0, 7.5, 6, 0, Math.PI, false);
  frameShape.lineTo(-6, 0);
  const hole = new THREE.Path();
  hole.moveTo(-R, 0); hole.lineTo(-R, OH - R); hole.absarc(0, OH - R, R, Math.PI, 0, true); hole.lineTo(R, 0); hole.closePath();
  frameShape.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(frameShape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 48 });
  const circ = circuitTex();
  const frameM = new THREE.MeshStandardMaterial({ color: 0x5a3a20, metalness: 0.9, roughness: 0.35, emissive: 0x58c8ff, emissiveMap: circ, emissiveIntensity: 0.35 });
  const frame = at(new THREE.Mesh(fg, frameM), [0, sY, -0.6]);
  frame.scale.set(1, 0.98, 1);
  group.add(frame);
  // gold archivolt rings
  group.add(at(tor(R + 0.25, 0.14, M.gold(), 64, Math.PI), [0, sY + OH - R, 0.7]));
  group.add(at(tor(R + 1.6, 0.1, M.gold(), 64, Math.PI), [0, sY + OH - R + 0.3, 0.7]));
  for (const s of [-1, 1]) {
    group.add(at(box(0.28, OH - R, 0.28, M.gold()), [s * (R + 0.25), sY + (OH - R) / 2, 0.7]));
    // obelisk pylons
    const py = new THREE.Group();
    py.add(at(box(1.2, 0.6, 1.2, M.marbleDark()), [0, 0.3, 0]));
    py.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.5, 7, 4), new THREE.MeshStandardMaterial({ color: 0x2a1d14, metalness: 0.8, roughness: 0.3, emissive: 0x58c8ff, emissiveMap: circ, emissiveIntensity: 0.6 })), [0, 4.1, 0], [0, Math.PI / 4, 0]));
    py.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.4), glow(0x9fe8ff, 3)), [0, 8.1, 0]));
    at(py, [s * 7.6, 0, 1.4]);
    group.add(py);
  }

  // behind the door: the time vortex
  const vortex = vortexMaterial(0xf2b84a, 0x3aa8ff);
  const vDisc = at(new THREE.Mesh(new THREE.CircleGeometry(4.6, 64), vortex), [0, sY + 4.1, -0.5]);
  group.add(vDisc);
  const backLight = at(new THREE.Mesh(new THREE.PlaneGeometry(OW, OH), additive(0x9fe8ff, 0)), [0, sY + OH / 2, -0.45]);
  group.add(backLight);

  // door leaves, hinged at the outer edge
  const leafM = new THREE.MeshStandardMaterial({ color: 0x8a5a2c, metalness: 1, roughness: 0.32, emissive: 0xf2b84a, emissiveMap: circ, emissiveIntensity: 0.25 });
  const leaves: THREE.Group[] = [];
  for (const side of [-1, 1] as const) {
    const shape = archShape(R, OH, side);
    const lg = new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 24 });
    lg.translate(-side * R, 0, -0.16);
    const leaf = new THREE.Mesh(lg, leafM);
    const pivot = new THREE.Group();
    pivot.position.set(side * R, sY, 0);
    pivot.add(leaf);
    // relief: half medallion + studs
    pivot.add(at(tor(1.6, 0.07, M.gold(), 48, Math.PI), [-side * R, 4.1, 0.2], [0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]));
    pivot.add(at(tor(1.0, 0.05, M.gold(), 48, Math.PI), [-side * R, 4.1, 0.2], [0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]));
    for (let i = 0; i < 6; i++) pivot.add(at(box(0.05, 0.05, 0.05, M.gold()), [-side * R + side * 0.9, 0.8 + i * 0.6, 0.2]));
    pivot.add(at(box(0.08, 3.4, 0.08, M.gold()), [-side * R + side * 2.2, 1.8, 0.2]));
    group.add(pivot);
    leaves.push(pivot);
  }
  const seam = at(box(0.06, OH - 0.2, 0.36, new THREE.MeshStandardMaterial({ color: 0, emissive: 0x9fe8ff, emissiveIntensity: 2 })), [0, sY + (OH - 0.2) / 2, 0]);
  group.add(seam);

  // astrolabe rings in front
  const rings: THREE.Group[] = [];
  [2.4, 1.85, 1.3].forEach((r, i) => {
    const gg = new THREE.Group();
    gg.add(tor(r, 0.06, i === 1 ? M.gold() : M.bronze(), 72));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      gg.add(at(box(0.05, 0.22, 0.05, glow(0x9fe8ff, 2)), [Math.cos(a) * r, Math.sin(a) * r, 0], [0, 0, a]));
    }
    at(gg, [0, sY + 4.1, 1.0 + i * 0.05]);
    rings.push(gg);
    group.add(gg);
  });
  const core = at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), glow(0xf2d28a, 3)), [0, sY + 4.1, 1.05]);
  group.add(core);

  // title over the door
  const title = labelMesh(7, 0.9, 1200);
  at(title.mesh, [0, sY + 12.2, 0.72]);
  group.add(title.mesh);

  let charge = 0, open = 0;
  const control: PortalControl = {
    view: { pos: new THREE.Vector3(0, 1.75, base.z + 11), look: new THREE.Vector3(0, 4.2, base.z) },
    through: new THREE.Vector3(0, 4.3, base.z - 3),
    pick: group,
    setCharge(v) { charge = v; },
    setOpen(v) { open = v; },
    setLabel(l: Lang) {
      title.draw({
        rtl: l === 'ar',
        lines: [{ text: STRINGS[l].portalOpen.toUpperCase(), size: 70, color: '#bfefff', font: FONTS.serif, weight: 700, letterSpacing: 8 }],
      });
    },
    update(t, dt) {
      const e = (x: number) => x * x * (3 - 2 * x);
      const o = e(Math.min(1, open));
      leaves[0].rotation.y = o * 1.45;
      leaves[1].rotation.y = -o * 1.45;
      rings.forEach((r, i) => {
        r.rotation.z += dt * (0.12 + charge * 2.5 * (i + 1)) * (i % 2 ? -1 : 1);
        r.rotation.x = Math.sin(t * 0.4 + i) * 0.15 + charge * (i - 1) * 0.6;
        r.rotation.y = Math.cos(t * 0.3 + i) * 0.15;
        r.scale.setScalar(1 + o * (0.5 + i * 0.25));
        r.position.z = 1.0 + i * 0.05 + o * 1.4;
      });
      core.rotation.set(t, t * 0.7, 0);
      core.scale.setScalar(1 + charge * 0.6 + Math.sin(t * 3) * 0.05);
      vortex.uniforms.uTime.value = t * (1 + charge * 2);
      vortex.uniforms.uIntensity.value = 0.25 + charge * 0.5 + o * 1.0;
      (backLight.material as THREE.MeshBasicMaterial).opacity = o * 0.65;
      (seam.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.5 + charge * 6;
      frameM.emissiveIntensity = 0.3 + charge * 1.4 + Math.sin(t * 2) * 0.08;
      leafM.emissiveIntensity = 0.2 + charge * 1.2;
      light.intensity = 40 + charge * 60 + o * 120;
    },
  };
  return { group, control };
}
