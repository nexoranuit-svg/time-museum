import * as THREE from 'three';
import { M, at, box, cyl, sph, tor, rod, v, gear, wheel, glow, onUpdate, rr, rand, additive, radialTex } from '../kit';

type Builder = () => THREE.Group;

/* ───────────── Difference Engine (1822) ───────────── */
const differenceEngine: Builder = () => {
  const g = new THREE.Group();
  g.add(at(box(2.4, 0.16, 1.1, M.darkWood()), [0, 0.08, 0]));
  g.add(at(box(2.2, 0.06, 0.95, M.bronze()), [0, 0.19, 0]));
  // frame posts
  for (const x of [-1.05, 1.05]) for (const z of [-0.4, 0.4]) g.add(at(cyl(0.035, 0.035, 2.1, M.bronze(), 10), [x, 1.25, z]));
  g.add(at(box(2.25, 0.08, 1.0, M.bronze()), [0, 2.3, 0]));
  g.add(at(box(2.25, 0.05, 1.0, M.bronze()), [0, 1.25, 0]));
  // 3 columns × 6 figure wheels
  const wheels: THREE.Mesh[] = [];
  [-0.6, 0, 0.6].forEach((x, ci) => {
    g.add(at(cyl(0.025, 0.025, 2.1, M.steel(), 8), [x, 1.25, 0]));
    for (let i = 0; i < 6; i++) {
      const w = gear(0.27, 30, 0.07, M.brass());
      at(w, [x, 0.42 + i * 0.32, 0], [Math.PI / 2, 0, 0]);
      w.userData.speed = (ci + 1) * (i % 2 ? 1 : -1) * 0.15;
      wheels.push(w);
      g.add(w);
      // number band
      g.add(at(cyl(0.245, 0.245, 0.03, M.white(), 30), [x, 0.42 + i * 0.32 + 0.05, 0]));
    }
    // sector arms between columns
    if (ci < 2) for (let i = 0; i < 6; i++) g.add(at(box(0.3, 0.02, 0.06, M.steel()), [x + 0.3, 0.5 + i * 0.32, 0.12]));
  });
  // crank
  const crank = new THREE.Group();
  crank.add(at(cyl(0.03, 0.03, 0.3, M.iron(), 8), [0, 0.15, 0]));
  crank.add(at(box(0.5, 0.04, 0.05, M.iron()), [0.22, 0.3, 0]));
  crank.add(at(cyl(0.035, 0.035, 0.2, M.darkWood(), 8), [0.45, 0.4, 0]));
  at(crank, [0, 2.34, 0]);
  g.add(crank);
  onUpdate(g, (t, dt) => {
    crank.rotation.y = t * 0.9;
    for (const w of wheels) w.rotation.y += w.userData.speed * dt * (Math.sin(t * 0.9) > 0 ? 1 : 0.2);
  });
  return g;
};

/* ───────────── ENIAC (1945) ───────────── */
const eniac: Builder = () => {
  const g = new THREE.Group();
  const panelM = new THREE.MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.5, roughness: 0.4 });
  const tubeGeom = new THREE.CylinderGeometry(0.022, 0.022, 0.09, 8);
  const tubeM = new THREE.MeshStandardMaterial({ color: 0x331a08, emissive: 0xff8a2a, emissiveIntensity: 1.6, roughness: 0.4 });
  const layout: [number, number, number][] = [];
  // U-shaped layout: left wing, back, right wing
  for (let i = 0; i < 4; i++) layout.push([-1.6, i * 0.66 - 0.7, Math.PI / 2]);
  for (let i = 0; i < 4; i++) layout.push([-1.0 + i * 0.66, -1.2, 0]);
  for (let i = 0; i < 4; i++) layout.push([1.6, i * 0.66 - 0.7, -Math.PI / 2]);
  const cols = 6, rows = 9;
  const tubes = new THREE.InstancedMesh(tubeGeom, tubeM, layout.length * cols * rows);
  const dummy = new THREE.Object3D();
  let n = 0;
  const panel = new THREE.Group();
  layout.forEach(([x, z, ry]) => {
    const p = new THREE.Group();
    p.add(at(box(0.62, 2.4, 0.32, panelM), [0, 1.2, 0]));
    p.add(at(box(0.56, 1.3, 0.02, M.iron()), [0, 1.55, 0.17]));
    // dials
    for (let i = 0; i < 4; i++) p.add(at(cyl(0.04, 0.04, 0.03, M.white(), 14), [-0.2 + i * 0.13, 0.65, 0.17], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3; i++) p.add(at(box(0.5, 0.012, 0.012, M.steel()), [0, 0.45 + i * 0.07, 0.17]));
    at(p, [x, 0, z], [0, ry, 0]);
    p.updateMatrix();
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        dummy.position.set(-0.2 + c * 0.08, 1.0 + r * 0.13, 0.2);
        dummy.updateMatrix();
        tubes.setMatrixAt(n++, p.matrix.clone().multiply(dummy.matrix));
      }
    panel.add(p);
  });
  g.add(panel);
  const colors = new Float32Array(tubes.count * 3).fill(1);
  tubes.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
  g.add(tubes);
  // patch cables
  const cableM = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
  for (let i = 0; i < 9; i++) {
    const a = layout[Math.floor(rr(0, 4))], b = layout[Math.floor(rr(4, 8))];
    const curve = new THREE.CatmullRomCurve3([v(a[0] + 0.18, 0.7, a[1]), v((a[0] + b[0]) / 2, rr(0.15, 0.4), (a[1] + b[1]) / 2 + 0.3), v(b[0], 0.7, b[1] + 0.18)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.018, 6), cableM));
  }
  // operator's cart with function table
  g.add(at(box(0.9, 0.7, 0.5, panelM), [0.3, 0.35, 0.5]));
  for (let i = 0; i < 24; i++) g.add(at(cyl(0.025, 0.025, 0.02, M.white(), 10), [-0.05 + (i % 8) * 0.1, 0.71, 0.35 + Math.floor(i / 8) * 0.12]));
  let acc = 0;
  onUpdate(g, (_t, dt) => {
    acc += dt;
    if (acc < 0.08) return;
    acc = 0;
    for (let k = 0; k < 40; k++) {
      const i = Math.floor(rr(0, tubes.count));
      const on = rr(0, 1) > 0.25 ? rr(0.6, 1.2) : 0.1;
      colors[i * 3] = on; colors[i * 3 + 1] = on; colors[i * 3 + 2] = on;
    }
    tubes.instanceColor!.needsUpdate = true;
  });
  return g;
};

/* ───────────── IBM PC (1981) ───────────── */
const personalComputer: Builder = () => {
  const g = new THREE.Group();
  const beige = M.beige();
  // system unit
  g.add(at(box(1.0, 0.28, 0.75, beige), [0, 0.14, 0]));
  for (const x of [-0.05, 0.27]) {
    g.add(at(box(0.28, 0.1, 0.01, M.black()), [x, 0.15, 0.376]));
    g.add(at(box(0.2, 0.012, 0.012, M.iron()), [x, 0.15, 0.385]));
  }
  g.add(at(box(0.24, 0.04, 0.01, M.iron()), [-0.38, 0.08, 0.376]));
  // monitor
  const mon = new THREE.Group();
  mon.add(at(box(0.78, 0.62, 0.5, beige), [0, 0.31, 0]));
  mon.add(at(cyl(0.12, 0.3, 0.35, beige, 4), [0, 0.31, -0.38], [Math.PI / 2, Math.PI / 4, 0]));
  mon.add(at(box(0.68, 0.52, 0.02, M.black()), [0, 0.32, 0.25]));
  // green phosphor screen with live text
  const c = document.createElement('canvas');
  c.width = 320; c.height = 240;
  const ctx = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const lines = ['The IBM Personal Computer DOS', 'Version 1.00 (C)Copyright IBM Corp 1981', '', 'A>dir', ' COMMAND  COM    3231', ' BASIC    COM   10880', ' 2 File(s)', '', 'A>'];
  let shown = 0, blink = 0, acc = 0;
  const draw = () => {
    ctx.fillStyle = '#031a08';
    ctx.fillRect(0, 0, 320, 240);
    ctx.fillStyle = '#4dff7a';
    ctx.font = '14px monospace';
    ctx.shadowColor = '#4dff7a';
    ctx.shadowBlur = 6;
    const vis = lines.slice(0, shown);
    vis.forEach((l, i) => ctx.fillText(l, 14, 24 + i * 22));
    if (blink % 2 === 0) ctx.fillRect(14 + (vis.length ? ctx.measureText(vis[vis.length - 1]).width : 0) + 2, 10 + (Math.max(vis.length, 1) - 1) * 22, 9, 16);
    tex.needsUpdate = true;
  };
  draw();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  at(screen, [0, 0.32, 0.262]);
  mon.add(screen);
  at(mon, [0, 0.28, -0.02]);
  g.add(mon);
  // keyboard
  const kb = new THREE.Group();
  kb.add(at(box(0.95, 0.05, 0.32, beige), [0, 0.025, 0], [0.08, 0, 0]));
  const keyG = new THREE.BoxGeometry(0.045, 0.03, 0.045);
  const keys = new THREE.InstancedMesh(keyG, new THREE.MeshStandardMaterial({ color: 0x8a8576, roughness: 0.6 }), 18 * 5);
  const d = new THREE.Object3D();
  let k = 0;
  for (let r = 0; r < 5; r++)
    for (let i = 0; i < 18; i++) {
      d.position.set(-0.42 + i * 0.05, 0.06 + r * 0.006, 0.1 - r * 0.055);
      d.updateMatrix();
      keys.setMatrixAt(k++, d.matrix);
    }
  kb.add(keys);
  at(kb, [0, 0, 0.62]);
  g.add(kb);
  onUpdate(g, (_t, dt) => {
    acc += dt;
    if (acc > 0.45) {
      acc = 0;
      blink++;
      if (shown < lines.length) shown++;
      else if (blink > 30) { shown = 0; blink = 0; }
      draw();
    }
  });
  return g;
};

/* ───────────── Gutenberg press (c. 1440) ───────────── */
const printingPress: Builder = () => {
  const g = new THREE.Group();
  const W = M.darkWood();
  for (const x of [-0.75, 0.75]) {
    g.add(at(box(0.22, 2.6, 0.26, W), [x, 1.3, 0]));
    g.add(at(box(0.3, 0.18, 1.6, W), [x, 0.09, 0]));
  }
  g.add(at(box(1.8, 0.28, 0.3, W), [0, 2.5, 0]));
  g.add(at(box(1.72, 0.22, 0.3, W), [0, 1.85, 0]));
  // screw
  const screw = new THREE.Group();
  screw.add(cyl(0.08, 0.08, 0.7, M.wood(), 16));
  for (let i = 0; i < 9; i++) screw.add(at(tor(0.085, 0.015, M.wood(), 16), [0, -0.3 + i * 0.075, 0], [Math.PI / 2, 0, 0.3]));
  const bar = at(cyl(0.025, 0.025, 1.0, M.iron(), 8), [0.45, -0.25, 0], [0, 0, Math.PI / 2]);
  screw.add(bar);
  at(screw, [0, 1.38, 0]);
  g.add(screw);
  const platen = at(box(0.7, 0.1, 0.55, W), [0, 1.0, 0]);
  g.add(platen);
  // bed rails + carriage
  g.add(at(box(0.9, 0.08, 2.2, W), [0, 0.8, 0.3]));
  g.add(at(box(1.2, 0.7, 0.2, W), [0, 0.4, 1.2]));
  const forme = new THREE.Group();
  forme.add(at(box(0.66, 0.08, 0.5, M.iron()), [0, 0.88, 0]));
  // paper sheet with printed columns
  const c = document.createElement('canvas');
  c.width = 256; c.height = 200;
  const x = c.getContext('2d')!;
  x.fillStyle = '#efe5cc'; x.fillRect(0, 0, 256, 200);
  x.fillStyle = '#2a1a10';
  for (let col = 0; col < 2; col++) for (let r = 0; r < 18; r++) x.fillRect(18 + col * 120, 18 + r * 9.5, rr(80, 104), 5);
  x.fillStyle = '#9a2418'; x.fillRect(18, 18, 18, 18);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const paper = at(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.46), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })), [0, 0.93, 0], [-Math.PI / 2, 0, 0]);
  forme.add(paper);
  g.add(forme);
  // type cases at side
  g.add(at(box(0.5, 0.04, 0.35, W), [1.2, 0.95, 0.6], [0.4, 0, 0]));
  onUpdate(g, (t) => {
    const p = Math.max(0, Math.sin(t * 0.8));
    screw.rotation.y = -p * 1.2;
    platen.position.y = 1.0 - p * 0.04;
    forme.position.z = 0.3 + Math.sin(t * 0.4) * 0.3;
  });
  return g;
};

/* ───────────── Morse telegraph (1844) ───────────── */
const telegraph: Builder = () => {
  const g = new THREE.Group();
  g.add(at(box(1.6, 0.08, 0.7, M.darkWood()), [0, 0.04, 0]));
  // key
  const keyBase = at(box(0.36, 0.04, 0.14, M.darkWood()), [-0.45, 0.1, 0.12]);
  g.add(keyBase);
  const lever = new THREE.Group();
  lever.add(at(box(0.34, 0.025, 0.04, M.brass()), [0.12, 0, 0]));
  lever.add(at(cyl(0.05, 0.045, 0.035, M.black(), 18), [0.27, 0.03, 0]));
  at(lever, [-0.55, 0.16, 0.12]);
  g.add(lever);
  g.add(at(cyl(0.02, 0.02, 0.06, M.brass(), 10), [-0.55, 0.13, 0.12]));
  // electromagnet + register
  for (const x of [0.05, 0.17]) g.add(at(cyl(0.05, 0.05, 0.22, M.copper(), 16), [x, 0.2, -0.1]));
  g.add(at(box(0.6, 0.32, 0.3, M.darkWood()), [0.4, 0.24, -0.15]));
  g.add(at(box(0.62, 0.04, 0.32, M.brass()), [0.4, 0.42, -0.15]));
  const gears = [gear(0.09, 16, 0.02, M.brass()), gear(0.06, 12, 0.02, M.brass())];
  at(gears[0], [0.3, 0.27, 0.01]);
  at(gears[1], [0.44, 0.3, 0.01]);
  gears.forEach((x) => g.add(x));
  // tape roll + tape with dots/dashes
  g.add(at(cyl(0.12, 0.12, 0.06, M.white(), 24), [0.72, 0.56, -0.15], [Math.PI / 2, 0, 0]));
  const c = document.createElement('canvas');
  c.width = 512; c.height = 32;
  const x = c.getContext('2d')!;
  x.fillStyle = '#f2ead6'; x.fillRect(0, 0, 512, 32);
  x.fillStyle = '#20263a';
  const msg = '.-- .... .- -  .... .- - ....  --. --- -..  .-- .-. --- ..- --. .... -';
  let px = 6;
  for (const ch of msg) {
    if (ch === '.') { x.fillRect(px, 13, 6, 6); px += 12; }
    else if (ch === '-') { x.fillRect(px, 13, 20, 6); px += 26; }
    else px += 14;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  const tape = at(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.05), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })), [0.05, 0.442, -0.05], [-Math.PI / 2, 0, 0]);
  g.add(tape);
  // wires
  const wireM = M.copper();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-0.4, 0.12, 0.05), v(-0.2, 0.09, -0.1), v(0.05, 0.1, -0.1)]), 16, 0.006, 5), wireM));
  const pattern = [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0];
  onUpdate(g, (t, dt) => {
    const down = pattern[Math.floor(t * 5) % pattern.length];
    lever.rotation.z = THREE.MathUtils.lerp(lever.rotation.z, down ? -0.07 : 0, 0.5);
    tex.offset.x += dt * 0.05;
    gears[0].rotation.z += dt * 0.8;
    gears[1].rotation.z -= dt * 1.2;
  });
  return g;
};

/* ───────────── Telephone ───────────── */
const telephone: Builder = () => {
  const g = new THREE.Group();
  const B = M.blackGloss();
  g.add(at(cyl(0.16, 0.2, 0.06, B, 32), [0, 0.03, 0]));
  g.add(at(cyl(0.12, 0.16, 0.06, B, 32), [0, 0.09, 0]));
  g.add(at(cyl(0.035, 0.045, 0.75, B, 16), [0, 0.48, 0]));
  g.add(at(tor(0.04, 0.008, M.brass(), 18), [0, 0.86, 0], [Math.PI / 2, 0, 0]));
  // mouthpiece
  const mouth = new THREE.Group();
  mouth.add(at(cyl(0.035, 0.07, 0.1, B, 24), [0, 0, 0.05], [Math.PI / 2, 0, 0]));
  mouth.add(at(cyl(0.065, 0.065, 0.01, M.iron(), 24), [0, 0, 0.1], [Math.PI / 2, 0, 0]));
  at(mouth, [0, 0.92, 0.04], [-0.2, 0, 0]);
  g.add(mouth);
  g.add(at(cyl(0.05, 0.05, 0.08, B, 16), [0, 0.92, 0]));
  // hook + receiver
  g.add(at(box(0.12, 0.015, 0.02, M.brass()), [0.08, 0.72, 0]));
  const rec = new THREE.Group();
  rec.add(at(cyl(0.022, 0.022, 0.2, B, 12), [0, 0, 0]));
  rec.add(at(cyl(0.05, 0.03, 0.07, B, 20), [0, -0.12, 0]));
  rec.add(at(cyl(0.045, 0.045, 0.012, M.iron(), 20), [0, -0.16, 0]));
  at(rec, [0.15, 0.64, 0]);
  g.add(rec);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(0.15, 0.5, 0), v(0.28, 0.25, 0.05), v(0.2, 0.06, 0.12), v(0.05, 0.05, 0.15)]), 24, 0.008, 6), M.iron()));
  onUpdate(g, (t) => (rec.rotation.z = Math.sin(t * 1.5) * 0.04));
  return g;
};

/* ───────────── Stephenson's Rocket (1829) ───────────── */
const rocket: Builder = () => {
  const g = new THREE.Group();
  const Y = M.yellowPaint();
  const big = [wheel(0.72, 12, 0.04, M.iron(), M.yellowPaint()), wheel(0.72, 12, 0.04, M.iron(), M.yellowPaint())];
  const small = [wheel(0.42, 10, 0.035, M.iron(), M.yellowPaint()), wheel(0.42, 10, 0.035, M.iron(), M.yellowPaint())];
  at(big[0], [0.9, 0.72, 0.62]); at(big[1], [0.9, 0.72, -0.62]);
  at(small[0], [-0.75, 0.42, 0.62]); at(small[1], [-0.75, 0.42, -0.62]);
  [...big, ...small].forEach((w) => g.add(w));
  g.add(at(cyl(0.05, 0.05, 1.4, M.iron(), 10), [0.9, 0.72, 0], [Math.PI / 2, 0, 0]));
  g.add(at(cyl(0.04, 0.04, 1.4, M.iron(), 10), [-0.75, 0.42, 0], [Math.PI / 2, 0, 0]));
  // frame
  for (const z of [0.5, -0.5]) g.add(at(box(2.2, 0.12, 0.06, M.darkWood()), [0.05, 0.75, z]));
  // boiler
  g.add(at(cyl(0.48, 0.48, 1.9, Y, 32), [0.15, 1.22, 0], [0, 0, Math.PI / 2]));
  for (const x of [-0.6, 0.15, 0.9]) g.add(at(tor(0.485, 0.018, M.brass(), 40), [x, 1.22, 0], [0, Math.PI / 2, 0]));
  g.add(at(sph(0.48, Y, 32), [1.1, 1.22, 0], [0, 0, 0], [0.25, 1, 1]));
  // firebox (copper) at back
  g.add(at(box(0.5, 0.9, 0.9, M.copper()), [-1.0, 1.05, 0]));
  // chimney
  g.add(at(cyl(0.13, 0.13, 1.8, M.white(), 20), [1.05, 2.35, 0]));
  g.add(at(cyl(0.2, 0.13, 0.15, M.black(), 20), [1.05, 3.28, 0]));
  // inclined cylinders + rods
  const rods: THREE.Mesh[] = [];
  for (const z of [0.66, -0.66]) {
    g.add(at(cyl(0.1, 0.1, 0.6, M.copper(), 16), [-0.45, 1.25, z], [0, 0, -0.65]));
    const r = box(0.9, 0.04, 0.03, M.steel());
    rods.push(r);
    g.add(r);
  }
  onUpdate(g, (t) => {
    const a = t * 1.6;
    big.forEach((w) => (w.rotation.z = -a));
    small.forEach((w) => (w.rotation.z = -a * (0.72 / 0.42)));
    rods.forEach((r, i) => {
      const px = 0.9 + Math.cos(-a) * 0.3, py = 0.72 + Math.sin(-a) * 0.3;
      const sx = -0.25, sy = 1.05;
      r.position.set((px + sx) / 2, (py + sy) / 2, i ? -0.7 : 0.7);
      r.rotation.z = Math.atan2(py - sy, px - sx);
    });
  });
  return g;
};

/* ───────────── Benz Patent-Motorwagen (1886) ───────────── */
const benz: Builder = () => {
  const g = new THREE.Group();
  const rear = [wheel(0.6, 16, 0.025, M.iron(), M.steel(), 0.06), wheel(0.6, 16, 0.025, M.iron(), M.steel(), 0.06)];
  at(rear[0], [-0.45, 0.6, 0.62]); at(rear[1], [-0.45, 0.6, -0.62]);
  const front = wheel(0.35, 12, 0.022, M.iron(), M.steel(), 0.05);
  at(front, [1.15, 0.35, 0]);
  [...rear, front].forEach((w) => g.add(w));
  g.add(at(cyl(0.025, 0.025, 1.3, M.iron(), 8), [-0.45, 0.6, 0], [Math.PI / 2, 0, 0]));
  // tubular frame
  const T = M.iron();
  for (const z of [0.35, -0.35]) {
    g.add(rod(v(-0.9, 0.55, z), v(0.8, 0.55, z * 0.5), 0.025, T));
    g.add(rod(v(0.8, 0.55, z * 0.5), v(1.15, 0.35, 0), 0.02, T));
  }
  // seat
  g.add(at(box(0.6, 0.12, 0.75, M.darkWood()), [0.15, 0.95, 0]));
  g.add(at(box(0.55, 0.1, 0.7, M.leather()), [0.15, 1.05, 0]));
  g.add(at(box(0.08, 0.45, 0.7, M.leather()), [-0.15, 1.28, 0], [0, 0, 0.15]));
  g.add(at(box(0.7, 0.4, 0.75, M.darkWood()), [0.15, 0.72, 0]));
  // rear engine and horizontal flywheel
  g.add(at(cyl(0.12, 0.12, 0.38, M.iron(), 16), [-0.65, 0.85, 0.1], [0, 0, Math.PI / 2]));
  g.add(at(box(0.25, 0.3, 0.25, M.copper()), [-0.75, 0.95, -0.2]));
  const fly = at(cyl(0.32, 0.32, 0.05, M.iron(), 32), [-0.55, 0.62, 0]);
  fly.add(at(box(0.6, 0.06, 0.08, M.steel()), [0, 0.03, 0]));
  g.add(fly);
  // chains (approx)
  for (const z of [0.5, -0.5]) g.add(at(box(0.45, 0.04, 0.02, M.iron()), [-0.25, 0.62, z], [0, 0, -0.05]));
  // tiller
  g.add(rod(v(1.15, 0.4, 0), v(0.62, 1.25, 0), 0.02, T));
  g.add(at(cyl(0.02, 0.02, 0.35, M.darkWood(), 8), [0.62, 1.25, 0], [Math.PI / 2, 0, 0]));
  onUpdate(g, (t) => {
    rear.forEach((w) => (w.rotation.z = -t * 1.2));
    front.rotation.z = -t * 1.2 * (0.6 / 0.35);
    fly.rotation.y = t * 6;
  });
  return g;
};

/* ───────────── Wright Flyer (1903) ───────────── */
const wrightFlyer: Builder = () => {
  const g = new THREE.Group();
  const F = M.fabric();
  const span = 6.2, chord = 1.0;
  for (const y of [0, 0.95]) {
    g.add(at(box(chord, 0.025, span, F), [0, y, 0]));
    for (let i = -12; i <= 12; i++) g.add(at(box(chord, 0.035, 0.015, M.wood()), [0, y, (i / 12) * span * 0.5]));
  }
  // struts
  for (let i = -4; i <= 4; i++)
    for (const x of [-0.42, 0.42]) g.add(at(cyl(0.012, 0.012, 0.95, M.wood(), 6), [x, 0.475, (i / 4) * span * 0.48]));
  // canard (front elevator)
  for (const y of [0.25, 0.6]) g.add(at(box(0.45, 0.02, 1.6, F), [1.8, y, 0]));
  for (const z of [0.6, -0.6]) {
    g.add(rod(v(0.5, 0.0, z), v(1.8, 0.25, z), 0.012, M.wood()));
    g.add(rod(v(0.5, 0.95, z), v(1.8, 0.6, z), 0.012, M.wood()));
  }
  // rudders
  for (const z of [0.18, -0.18]) g.add(at(box(0.5, 0.9, 0.015, F), [-2.1, 0.45, z]));
  for (const z of [0.6, -0.6]) g.add(rod(v(-0.5, 0.48, z), v(-2.1, 0.48, 0), 0.012, M.wood()));
  // engine
  g.add(at(box(0.35, 0.2, 0.3, M.iron()), [-0.1, 0.12, 0.3]));
  // propellers (pusher)
  const props: THREE.Group[] = [];
  for (const z of [1.25, -1.25]) {
    const p = new THREE.Group();
    p.add(at(box(0.05, 1.3, 0.11, M.wood()), [0, 0, 0], [0, 0.3, 0]));
    at(p, [-0.6, 0.48, z]);
    props.push(p);
    g.add(p);
  }
  // skids
  for (const z of [0.3, -0.3]) g.add(rod(v(-0.4, -0.25, z), v(1.4, -0.1, z), 0.015, M.wood()));
  // pilot (prone)
  g.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), M.darkWood()), [0.1, 0.08, -0.15], [0, 0, Math.PI / 2]));
  onUpdate(g, (t) => props.forEach((p, i) => (p.rotation.x = t * (i ? -4 : 4))));
  return g;
};

/* ───────────── Hooke's microscope (1665) ───────────── */
const microscope: Builder = () => {
  const g = new THREE.Group();
  const B = M.brass();
  g.add(at(cyl(0.3, 0.34, 0.06, M.darkWood(), 32), [0, 0.03, 0]));
  g.add(at(cyl(0.025, 0.03, 0.9, B, 12), [-0.18, 0.5, 0]));
  g.add(at(box(0.18, 0.04, 0.06, B), [-0.1, 0.8, 0]));
  const tube = new THREE.Group();
  tube.add(at(cyl(0.07, 0.07, 0.42, M.leather(), 24), [0, 0, 0]));
  tube.add(at(cyl(0.055, 0.06, 0.22, M.leather(), 24), [0, 0.3, 0]));
  tube.add(at(cyl(0.035, 0.05, 0.1, B, 20), [0, 0.45, 0]));
  tube.add(at(cyl(0.05, 0.03, 0.12, B, 20), [0, -0.27, 0]));
  for (const y of [-0.2, 0.2, 0.41]) tube.add(at(tor(0.072, 0.012, B, 24), [0, y, 0], [Math.PI / 2, 0, 0]));
  at(tube, [0.0, 0.86, 0], [0, 0, -0.25]);
  g.add(tube);
  // stage + specimen pin
  g.add(at(cyl(0.11, 0.11, 0.015, B, 24), [0.1, 0.46, 0]));
  g.add(at(cyl(0.005, 0.005, 0.12, M.steel(), 6), [0.1, 0.52, 0]));
  // oil lamp + water globe condenser
  g.add(at(cyl(0.012, 0.012, 0.55, B, 8), [0.42, 0.3, 0.05]));
  g.add(at(sph(0.1, M.glass(), 24), [0.3, 0.55, 0.05]));
  g.add(at(sph(0.08, new THREE.MeshPhysicalMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.35, roughness: 0.05 }), 20), [0.3, 0.55, 0.05]));
  g.add(at(cyl(0.06, 0.07, 0.1, B, 20), [0.48, 0.45, 0.05]));
  const flame = at(sph(0.025, glow(0xffaa44, 3), 10), [0.48, 0.52, 0.05], [0, 0, 0], [1, 1.8, 1]);
  g.add(flame);
  onUpdate(g, (t) => flame.scale.set(1, 1.6 + Math.sin(t * 13) * 0.25, 1));
  return g;
};

/* ───────────── Penicillin dish (1928) ───────────── */
const penicillin: Builder = () => {
  const g = new THREE.Group();
  g.add(at(cyl(0.6, 0.62, 0.06, M.darkWood(), 48), [0, 0.03, 0]));
  g.add(at(cyl(0.5, 0.5, 0.08, M.glass(), 48, true), [0, 0.1, 0]));
  g.add(at(cyl(0.49, 0.49, 0.04, new THREE.MeshStandardMaterial({ color: 0xd7b35a, roughness: 0.3, transparent: true, opacity: 0.85 }), 48), [0, 0.08, 0]));
  // mould colony
  const mould = new THREE.Group();
  const mm = new THREE.MeshStandardMaterial({ color: 0x9fb48c, roughness: 0.95 });
  mould.add(at(sph(0.11, mm, 20), [0, 0, 0], [0, 0, 0], [1, 0.35, 1]));
  for (let i = 0; i < 30; i++) {
    const a = rr(0, Math.PI * 2), r = rr(0.02, 0.12);
    mould.add(at(sph(rr(0.012, 0.03), new THREE.MeshStandardMaterial({ color: rand() > 0.5 ? 0xe9eadf : 0x6f8f5a, roughness: 1 }), 8), [Math.cos(a) * r, 0.02, Math.sin(a) * r]));
  }
  at(mould, [-0.12, 0.105, 0.05]);
  g.add(mould);
  // halo
  const halo = at(new THREE.Mesh(new THREE.RingGeometry(0.13, 0.25, 40), new THREE.MeshBasicMaterial({ color: 0xf8eecf, transparent: true, opacity: 0.35 })), [-0.12, 0.102, 0.05], [-Math.PI / 2, 0, 0]);
  g.add(halo);
  // bacterial colonies, avoiding the halo
  const dot = new THREE.SphereGeometry(0.012, 6, 4);
  const inst = new THREE.InstancedMesh(dot, new THREE.MeshStandardMaterial({ color: 0xf1e6b0, roughness: 0.6 }), 260);
  const d = new THREE.Object3D();
  let n = 0;
  while (n < 260) {
    const a = rr(0, Math.PI * 2), r = Math.sqrt(rand()) * 0.46;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x + 0.12, z - 0.05) < 0.26) continue;
    d.position.set(x, 0.1, z);
    d.scale.set(1, 0.4, 1).multiplyScalar(rr(0.6, 1.4));
    d.updateMatrix();
    inst.setMatrixAt(n++, d.matrix);
  }
  g.add(inst);
  // glass bell jar
  const jar = new THREE.Group();
  jar.add(at(cyl(0.56, 0.56, 0.55, M.glass(), 48, true), [0, 0.35, 0]));
  jar.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.glass()), [0, 0.62, 0]));
  jar.add(at(sph(0.05, M.glass(), 16), [0, 1.2, 0]));
  g.add(jar);
  onUpdate(g, (t) => ((halo.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(t * 1.5) * 0.1));
  return g;
};

/* ───────────── DNA double helix (1953) ───────────── */
const dna: Builder = () => {
  const g = new THREE.Group();
  const helix = new THREE.Group();
  const baseColors = [0xd94a3a, 0x3a7bd9, 0xe0b020, 0x3aa86b];
  const steps = 40, rise = 0.06, R = 0.28;
  const pts1: THREE.Vector3[] = [], pts2: THREE.Vector3[] = [];
  for (let i = 0; i < steps; i++) {
    const a = i * 0.6, y = 0.15 + i * rise;
    const p1 = v(Math.cos(a) * R, y, Math.sin(a) * R);
    const p2 = v(Math.cos(a + Math.PI * 0.8) * R, y, Math.sin(a + Math.PI * 0.8) * R);
    pts1.push(p1); pts2.push(p2);
    const mid = p1.clone().lerp(p2, 0.5);
    helix.add(rod(p1, mid, 0.022, new THREE.MeshStandardMaterial({ color: baseColors[i % 4], metalness: 0.4, roughness: 0.35 })));
    helix.add(rod(mid, p2, 0.022, new THREE.MeshStandardMaterial({ color: baseColors[(i + 2) % 4], metalness: 0.4, roughness: 0.35 })));
    helix.add(at(sph(0.035, M.steel(), 10), p1.toArray() as [number, number, number]));
    helix.add(at(sph(0.035, M.steel(), 10), p2.toArray() as [number, number, number]));
  }
  for (const pts of [pts1, pts2]) helix.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.018, 8), M.chrome()));
  g.add(helix);
  g.add(at(cyl(0.012, 0.012, steps * rise + 0.3, M.steel(), 8), [0, (steps * rise) / 2 + 0.1, 0]));
  g.add(at(cyl(0.3, 0.34, 0.08, M.marbleDark(), 32), [0, 0.04, 0]));
  onUpdate(g, (_t, dt) => (helix.rotation.y += dt * 0.35));
  return g;
};

/* ───────────── Galileo's telescope (1609) ───────────── */
const galileo: Builder = () => {
  const g = new THREE.Group();
  const tube = new THREE.Group();
  tube.add(at(cyl(0.045, 0.055, 1.5, M.leather(), 24), [0, 0, 0]));
  for (const y of [-0.72, -0.4, 0, 0.4, 0.72]) tube.add(at(tor(0.056 - (y + 0.75) * 0.006, 0.01, M.gold(), 24), [0, y, 0], [Math.PI / 2, 0, 0]));
  tube.add(at(cyl(0.06, 0.06, 0.06, M.brass(), 24), [0, 0.76, 0]));
  tube.add(at(cyl(0.03, 0.04, 0.12, M.brass(), 18), [0, -0.8, 0]));
  at(tube, [0, 1.25, 0], [0, 0, -1.05]);
  g.add(tube);
  // stand
  g.add(at(sph(0.06, M.brass(), 16), [0, 1.2, 0]));
  g.add(at(cyl(0.025, 0.03, 1.1, M.darkWood(), 12), [0, 0.62, 0]));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    g.add(rod(v(0, 0.2, 0), v(Math.cos(a) * 0.4, 0.0, Math.sin(a) * 0.4), 0.02, M.darkWood()));
  }
  // small Jupiter + moons sketch disk
  const planet = new THREE.Group();
  planet.add(sph(0.07, new THREE.MeshStandardMaterial({ color: 0xd8b48a, roughness: 0.7 }), 20));
  const moons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const m = sph(0.015, M.white(), 8);
    moons.push(m);
    planet.add(m);
  }
  at(planet, [0.9, 1.9, 0]);
  g.add(planet);
  onUpdate(g, (t) => moons.forEach((m, i) => {
    const r = 0.12 + i * 0.05, a = t * (1.2 / (i + 1)) + i;
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.25);
  }));
  return g;
};

/* ───────────── Sputnik 1 (1957) ───────────── */
const sputnik: Builder = () => {
  const g = new THREE.Group();
  const body = new THREE.Group();
  body.add(sph(0.29, M.chrome(), 48));
  body.add(at(tor(0.292, 0.006, M.steel(), 64), [0, 0, 0], [0, Math.PI / 2, 0]));
  for (const [y, z] of [[0.12, 0.12], [-0.12, 0.12], [0.12, -0.12], [-0.12, -0.12]] as const) {
    const base = v(-0.22, y * 0.8, z * 0.8);
    body.add(at(cyl(0.02, 0.02, 0.05, M.steel(), 8), base.toArray() as [number, number, number], [0, 0, Math.PI / 2]));
    body.add(rod(base, v(-0.22 - 2.2, y * 4.5, z * 4.5), 0.006, M.steel(), 6));
  }
  g.add(body);
  onUpdate(g, (t) => {
    body.rotation.y = t * 0.25;
    body.rotation.z = Math.sin(t * 0.4) * 0.1;
  });
  return g;
};

/* ───────────── Apollo 11 Lunar Module (1969) ───────────── */
const lunarModule: Builder = () => {
  const g = new THREE.Group();
  const F = M.foil();
  // descent stage (octagonal)
  g.add(at(cyl(1.0, 1.0, 0.9, F, 8), [0, 1.35, 0], [0, Math.PI / 8, 0]));
  g.add(at(cyl(0.35, 0.5, 0.45, M.iron(), 24, true), [0, 0.7, 0]));
  // legs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const top = v(Math.cos(a) * 0.85, 1.6, Math.sin(a) * 0.85);
    const foot = v(Math.cos(a) * 1.85, 0.08, Math.sin(a) * 1.85);
    g.add(rod(top, foot, 0.05, F));
    g.add(rod(v(Math.cos(a) * 0.9, 1.0, Math.sin(a) * 0.9), foot.clone().lerp(top, 0.35), 0.025, M.steel()));
    g.add(at(cyl(0.25, 0.28, 0.07, M.foil(), 20), [foot.x, 0.04, foot.z]));
    if (i === 0) for (let k = 0; k < 7; k++) g.add(at(box(0.3, 0.025, 0.04, M.steel()), [foot.x * (0.55 + k * 0.06), 0.25 + k * 0.17, foot.z * (0.55 + k * 0.06)], [0, -a, 0]));
  }
  // ascent stage
  const asc = new THREE.Group();
  const grey = new THREE.MeshStandardMaterial({ color: 0x9a9da3, metalness: 0.7, roughness: 0.45 });
  asc.add(at(box(1.3, 0.85, 1.1, grey), [0, 0.42, 0]));
  asc.add(at(box(0.8, 0.5, 0.6, grey), [0, 0.6, 0.55], [0.25, 0, 0]));
  asc.add(at(box(0.6, 0.6, 0.8, M.black()), [-0.6, 0.35, -0.1], [0, 0, 0.2]));
  asc.add(at(box(0.5, 0.55, 0.7, grey), [0.62, 0.45, -0.1]));
  for (const x of [-0.18, 0.18]) asc.add(at(box(0.18, 0.16, 0.02, M.blackGloss()), [x, 0.75, 0.86], [-0.4, x > 0 ? -0.4 : 0.4, 0]));
  asc.add(at(box(0.35, 0.4, 0.02, M.iron()), [0, 0.3, 0.56]));
  // antennae and dish
  asc.add(at(cyl(0.012, 0.012, 0.6, M.steel(), 6), [0.5, 1.1, -0.3]));
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 8, 0, Math.PI * 2, 0, 0.9), new THREE.MeshStandardMaterial({ color: 0xeeeeee, side: THREE.DoubleSide, roughness: 0.5 }));
  at(dish, [-0.45, 1.25, -0.4], [Math.PI * 0.75, 0, 0.3]);
  asc.add(dish);
  // RCS quads
  for (const [x, z] of [[0.75, 0.6], [-0.75, 0.6], [0.75, -0.6], [-0.75, -0.6]] as const) {
    asc.add(at(box(0.12, 0.12, 0.12, grey), [x, 0.7, z]));
    for (const d of [[0.1, 0, 0], [-0.1, 0, 0], [0, 0.1, 0], [0, -0.1, 0]] as const) asc.add(at(cyl(0.02, 0.035, 0.08, M.iron(), 8), [x + d[0], 0.7 + d[1], z], [0, 0, d[0] ? Math.PI / 2 : 0]));
  }
  at(asc, [0, 1.8, 0]);
  g.add(asc);
  // regolith base disc with footprint
  const ground = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 1 }));
  at(ground, [0, 0.005, 0], [-Math.PI / 2, 0, 0]);
  g.add(ground);
  return g;
};

export const PAST_MODELS: Record<string, Builder> = {
  'difference-engine': differenceEngine,
  eniac,
  'personal-computer': personalComputer,
  'printing-press': printingPress,
  telegraph,
  telephone,
  'rocket-locomotive': rocket,
  'benz-motorwagen': benz,
  'wright-flyer': wrightFlyer,
  microscope,
  penicillin,
  dna,
  'galileo-telescope': galileo,
  sputnik,
  'lunar-module': lunarModule,
};

// keep tree-shaker from complaining about helpers used only in some builds
void additive; void radialTex;
