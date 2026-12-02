import * as THREE from 'three';

/* ───────────────────────── random ───────────────────────── */
let seed = 1337;
export const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
export const rr = (a: number, b: number) => a + (b - a) * rand();

/* ───────────────────────── canvas textures ───────────────────────── */
function canvas(w: number, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function toTex(c: HTMLCanvasElement, repeat?: [number, number], srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function veins(g: CanvasRenderingContext2D, w: number, h: number, color: string, n: number, width: number) {
  g.save();
  g.strokeStyle = color;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rr(0.08, 0.35);
    g.lineWidth = rr(width * 0.3, width);
    g.beginPath();
    let x = rr(-w * 0.2, w), y = rr(0, h);
    g.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += rr(20, w / 5);
      y += rr(-h / 7, h / 7);
      g.quadraticCurveTo(x - rr(-40, 40), y + rr(-40, 40), x, y);
    }
    g.stroke();
  }
  g.restore();
}

function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, n = 9000) {
  for (let i = 0; i < n; i++) {
    const v = rand() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${rr(0, amount)})`;
    g.fillRect(rr(0, w), rr(0, h), rr(1, 3), rr(1, 3));
  }
}

const cache = new Map<string, THREE.Texture>();
const memo = (key: string, f: () => THREE.Texture) => {
  if (!cache.has(key)) cache.set(key, f());
  return cache.get(key)!;
};

/** Polished marble floor: 2 × 2 tiles per texture repeat with brass joints. */
export const floorTex = () =>
  memo('floor', () => {
    const [c, g] = canvas(1024);
    const tiles = [
      ['#e9dfcc', '#b9a582'],
      ['#3a2a20', '#7a5c3e'],
    ];
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const [base, vein] = tiles[(i + j) % 2];
        g.save();
        g.beginPath();
        g.rect(i * 512, j * 512, 512, 512);
        g.clip();
        g.fillStyle = base;
        g.fillRect(i * 512, j * 512, 512, 512);
        veins(g, 1024, 1024, vein, 14, 7);
        grain(g, 1024, 1024, 0.05, 3000);
        g.restore();
      }
    // inlaid diamond
    g.strokeStyle = '#c9a25a';
    g.lineWidth = 6;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g.strokeRect(i * 512 + 3, j * 512 + 3, 506, 506);
      }
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(512, 0); g.lineTo(1024, 512); g.lineTo(512, 1024); g.lineTo(0, 512); g.closePath();
    g.stroke();
    return toTex(c, [1, 1]);
  });

export const marbleTex = (tone: 'light' | 'dark' = 'light') =>
  memo('marble' + tone, () => {
    const [c, g] = canvas(512);
    g.fillStyle = tone === 'light' ? '#ece3d3' : '#2d211b';
    g.fillRect(0, 0, 512, 512);
    veins(g, 512, 512, tone === 'light' ? '#a8977c' : '#9c7a52', 18, 5);
    grain(g, 512, 512, 0.04, 2500);
    return toTex(c, [1, 1]);
  });

export const plasterTex = () =>
  memo('plaster', () => {
    const [c, g] = canvas(512);
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#6e2f2a');
    grd.addColorStop(1, '#5a2420');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    // damask-like pattern
    g.globalAlpha = 0.09;
    g.fillStyle = '#e8c98a';
    for (let y = 0; y < 512; y += 64)
      for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) {
        g.beginPath();
        g.ellipse(x + 16, y + 32, 9, 18, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(x + 16, y + 32, 18, 6, 0, 0, Math.PI * 2);
        g.fill();
      }
    g.globalAlpha = 1;
    grain(g, 512, 512, 0.05, 6000);
    return toTex(c, [1, 1]);
  });

export const cofferTex = () =>
  memo('coffer', () => {
    const [c, g] = canvas(512);
    g.fillStyle = '#d9ccb4';
    g.fillRect(0, 0, 512, 512);
    const s = 256;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = i * s, y = j * s;
        for (let k = 0; k < 4; k++) {
          const p = 20 + k * 18;
          g.fillStyle = `rgb(${200 - k * 22},${186 - k * 22},${160 - k * 22})`;
          g.fillRect(x + p, y + p, s - p * 2, s - p * 2);
        }
        g.fillStyle = '#c9a25a';
        g.beginPath();
        g.arc(x + s / 2, y + s / 2, 14, 0, Math.PI * 2);
        g.fill();
      }
    g.strokeStyle = '#b08a48';
    g.lineWidth = 4;
    g.strokeRect(0, 0, 512, 512);
    return toTex(c, [1, 1]);
  });

export const woodTex = (dark = false) =>
  memo('wood' + dark, () => {
    const [c, g] = canvas(256, 512);
    g.fillStyle = dark ? '#3b2416' : '#8a5a34';
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = dark ? `rgba(20,10,5,${rr(0.1, 0.4)})` : `rgba(60,30,10,${rr(0.1, 0.35)})`;
      g.lineWidth = rr(1, 4);
      g.beginPath();
      const x = rr(0, 256);
      g.moveTo(x, 0);
      g.bezierCurveTo(x + rr(-20, 20), 170, x + rr(-20, 20), 340, x + rr(-10, 10), 512);
      g.stroke();
    }
    return toTex(c, [1, 1]);
  });

export const foilTex = () =>
  memo('foil', () => {
    const [c, g] = canvas(512);
    g.fillStyle = '#c8952f';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const x = rr(0, 512), y = rr(0, 512), r = rr(8, 50);
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const l = rand() > 0.5;
      grd.addColorStop(0, l ? 'rgba(255,230,150,0.55)' : 'rgba(90,50,10,0.45)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k) * r * rr(0.4, 1), y + Math.sin(k * 1.3) * r * rr(0.4, 1));
      g.fill();
    }
    return toTex(c, [1, 1]);
  });

export const leatherTex = () =>
  memo('leather', () => {
    const [c, g] = canvas(256);
    g.fillStyle = '#4a2a18';
    g.fillRect(0, 0, 256, 256);
    grain(g, 256, 256, 0.12, 4000);
    g.strokeStyle = '#c9a25a';
    g.lineWidth = 3;
    for (let y = 20; y < 256; y += 60) {
      g.beginPath();
      for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 12) * 5);
      g.stroke();
    }
    return toTex(c, [1, 1]);
  });

/** Glowing grid for the future floor. */
export const futureFloorTex = () =>
  memo('ffloor', () => {
    const [c, g] = canvas(1024);
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 1024, 1024);
    const cx = 512;
    g.strokeStyle = 'rgba(80,190,255,0.9)';
    for (let r = 40; r < 512; r += 40) {
      g.lineWidth = r % 160 === 0 ? 3 : 1;
      g.globalAlpha = r % 160 === 0 ? 0.9 : 0.35;
      g.beginPath();
      g.arc(cx, cx, r, 0, Math.PI * 2);
      g.stroke();
    }
    for (let a = 0; a < 72; a++) {
      g.globalAlpha = a % 6 === 0 ? 0.6 : 0.18;
      g.lineWidth = a % 6 === 0 ? 2 : 1;
      g.beginPath();
      g.moveTo(cx + Math.cos((a / 72) * Math.PI * 2) * 60, cx + Math.sin((a / 72) * Math.PI * 2) * 60);
      g.lineTo(cx + Math.cos((a / 72) * Math.PI * 2) * 512, cx + Math.sin((a / 72) * Math.PI * 2) * 512);
      g.stroke();
    }
    return toTex(c, undefined);
  });

export const windowsTex = () =>
  memo('windows', () => {
    const [c, g] = canvas(128, 256);
    g.fillStyle = '#05080f';
    g.fillRect(0, 0, 128, 256);
    for (let y = 4; y < 256; y += 10)
      for (let x = 4; x < 128; x += 9) {
        if (rand() < 0.45) continue;
        const warm = rand() < 0.3;
        g.fillStyle = warm ? `rgba(255,200,120,${rr(0.4, 1)})` : `rgba(120,200,255,${rr(0.3, 1)})`;
        g.fillRect(x, y, 5, 6);
      }
    return toTex(c, [1, 1]);
  });

export const radialTex = (inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') =>
  memo('radial' + inner + outer, () => {
    const [c, g] = canvas(256);
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, inner);
    grd.addColorStop(1, outer);
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    return toTex(c);
  });

/** Vertical gradient used by fake light cones (bright on top, transparent at bottom). */
export const coneTex = () =>
  memo('cone', () => {
    const [c, g] = canvas(16, 256);
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 16, 256);
    return toTex(c);
  });

export const circuitTex = () =>
  memo('circuit', () => {
    const [c, g] = canvas(512, 1024);
    g.fillStyle = '#000';
    g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = '#fff';
    g.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) {
      let x = Math.round(rr(0, 512) / 16) * 16, y = Math.round(rr(0, 1024) / 16) * 16;
      g.lineWidth = rand() < 0.2 ? 3 : 1.5;
      g.globalAlpha = rr(0.4, 1);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        const dir = Math.floor(rr(0, 4));
        const len = Math.round(rr(1, 6)) * 16;
        if (dir === 0) x += len; else if (dir === 1) x -= len; else if (dir === 2) y += len; else y -= len;
        g.lineTo(x, y);
      }
      g.stroke();
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
    return toTex(c, undefined, false);
  });

/* ───────────────────────── text labels ───────────────────────── */
export interface TextLine {
  text: string;
  size: number;
  color: string;
  font?: string;
  weight?: number | string;
  gap?: number;
  maxLines?: number;
  letterSpacing?: number;
}

const FONT_SERIF = '"Cinzel", "Noto Naskh Arabic", Georgia, serif';
const FONT_SANS = '"Inter", "Noto Kufi Arabic", system-ui, sans-serif';
const FONT_TECH = '"Exo 2", "Noto Kufi Arabic", system-ui, sans-serif';
export const FONTS = { serif: FONT_SERIF, sans: FONT_SANS, tech: FONT_TECH };

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export interface LabelOpts {
  w: number;
  h: number;
  lines: TextLine[];
  rtl?: boolean;
  bg?: (g: CanvasRenderingContext2D, w: number, h: number) => void;
  align?: 'center' | 'start';
  pad?: number;
  valign?: 'center' | 'top';
  /** px reserved on the end side (e.g. for a QR code) */
  reserve?: number;
}

export function drawLabel(c: HTMLCanvasElement, o: LabelOpts) {
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, o.w, o.h);
  o.bg?.(g, o.w, o.h);
  const pad = o.pad ?? 40;
  g.direction = o.rtl ? 'rtl' : 'ltr';
  const center = o.align !== 'start';
  g.textAlign = center ? 'center' : o.rtl ? 'right' : 'left';
  g.textBaseline = 'top';
  const x = center ? o.w / 2 : o.rtl ? o.w - pad : pad;
  // measure
  const blocks = o.lines.map((l) => {
    g.font = `${l.weight ?? 600} ${l.size}px ${l.font ?? FONT_SANS}`;
    let ls = wrap(g, l.text, o.w - pad * 2 - (o.reserve ?? 0));
    if (l.maxLines && ls.length > l.maxLines) ls = ls.slice(0, l.maxLines);
    return { l, ls };
  });
  const total = blocks.reduce((s, b) => s + b.ls.length * b.l.size * 1.25 + (b.l.gap ?? 0), 0);
  let y = o.valign === 'top' ? pad : (o.h - total) / 2;
  for (const b of blocks) {
    g.font = `${b.l.weight ?? 600} ${b.l.size}px ${b.l.font ?? FONT_SANS}`;
    g.fillStyle = b.l.color;
    if ('letterSpacing' in g) (g as any).letterSpacing = `${b.l.letterSpacing ?? 0}px`;
    for (const s of b.ls) {
      g.fillText(s, x, y);
      y += b.l.size * 1.25;
    }
    y += b.l.gap ?? 0;
  }
}

/** A plane mesh carrying a canvas text label that can be redrawn (e.g. on language change). */
export function labelMesh(width: number, height: number, px = 512, transparent = true) {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round((px * height) / width);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  const draw = (o: Omit<LabelOpts, 'w' | 'h'>) => {
    drawLabel(c, { ...o, w: c.width, h: c.height });
    tex.needsUpdate = true;
  };
  return { mesh, draw, canvas: c, tex };
}

/* ───────────────────────── materials ───────────────────────── */
const mats = new Map<string, THREE.Material>();
const mm = <T extends THREE.Material>(key: string, f: () => T): T => {
  if (!mats.has(key)) mats.set(key, f());
  return mats.get(key) as T;
};

export const M = {
  brass: () => mm('brass', () => new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 1, roughness: 0.28 })),
  bronze: () => mm('bronze', () => new THREE.MeshStandardMaterial({ color: 0x8c5a2c, metalness: 1, roughness: 0.38 })),
  gold: () => mm('gold', () => new THREE.MeshStandardMaterial({ color: 0xe0b45a, metalness: 1, roughness: 0.2 })),
  copper: () => mm('copper', () => new THREE.MeshStandardMaterial({ color: 0xb86a3a, metalness: 1, roughness: 0.3 })),
  iron: () => mm('iron', () => new THREE.MeshStandardMaterial({ color: 0x2a2a2c, metalness: 0.8, roughness: 0.5 })),
  steel: () => mm('steel', () => new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 1, roughness: 0.22 })),
  chrome: () => mm('chrome', () => new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06 })),
  black: () => mm('black', () => new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.2, roughness: 0.45 })),
  blackGloss: () => mm('blackGloss', () => new THREE.MeshStandardMaterial({ color: 0x0b0b0c, metalness: 0.3, roughness: 0.15 })),
  white: () => mm('white', () => new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.5 })),
  beige: () => mm('beige', () => new THREE.MeshStandardMaterial({ color: 0xd8cdb0, roughness: 0.6 })),
  wood: () => mm('wood', () => new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.65 })),
  darkWood: () => mm('darkWood', () => new THREE.MeshStandardMaterial({ map: woodTex(true), roughness: 0.5 })),
  leather: () => mm('leather', () => new THREE.MeshStandardMaterial({ map: leatherTex(), roughness: 0.7 })),
  fabric: () => mm('fabric', () => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.9, side: THREE.DoubleSide })),
  foil: () => mm('foil', () => new THREE.MeshStandardMaterial({ map: foilTex(), metalness: 0.9, roughness: 0.35 })),
  marble: () => mm('marble', () => new THREE.MeshStandardMaterial({ map: marbleTex('light'), color: 0xcdb99a, roughness: 0.3 })),
  marbleDark: () => mm('marbleDark', () => new THREE.MeshStandardMaterial({ map: marbleTex('dark'), roughness: 0.2 })),
  glass: () =>
    mm('glass', () =>
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.12, envMapIntensity: 1.5, depthWrite: false }),
    ),
  yellowPaint: () => mm('yellowPaint', () => new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.35, metalness: 0.2 })),
  redPaint: () => mm('redPaint', () => new THREE.MeshStandardMaterial({ color: 0x9a2418, roughness: 0.4 })),
  // future
  pearl: () => mm('pearl', () => new THREE.MeshPhysicalMaterial({ color: 0xf4f6fa, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 })),
  graphite: () => mm('graphite', () => new THREE.MeshStandardMaterial({ color: 0x1a1f2a, roughness: 0.35, metalness: 0.7 })),
  silver: () => mm('silver', () => new THREE.MeshStandardMaterial({ color: 0xd8e0ec, roughness: 0.15, metalness: 1 })),
};

export const glow = (color: number, intensity = 2) =>
  mm('glow' + color + intensity, () => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1 }));

export const additive = (color: number, opacity = 0.5, map?: THREE.Texture) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    ...(map ? { map } : {}),
    toneMapped: false,
  });

export const holo = (color = 0x58c8ff, opacity = 0.35) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

/* ───────────────────────── primitives ───────────────────────── */
type V3 = [number, number, number];
export function at<T extends THREE.Object3D>(o: T, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s?: number | V3): T {
  o.position.set(...p);
  o.rotation.set(...r);
  if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s);
  return o;
}
const geo = new Map<string, THREE.BufferGeometry>();
const gg = (k: string, f: () => THREE.BufferGeometry) => {
  if (!geo.has(k)) geo.set(k, f());
  return geo.get(k)!;
};
export const box = (w: number, h: number, d: number, m: THREE.Material) =>
  new THREE.Mesh(gg(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m);
export const cyl = (rt: number, rb: number, h: number, m: THREE.Material, seg = 24, open = false) =>
  new THREE.Mesh(gg(`c${rt},${rb},${h},${seg},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open)), m);
export const sph = (r: number, m: THREE.Material, seg = 24) =>
  new THREE.Mesh(gg(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7))), m);
export const tor = (r: number, t: number, m: THREE.Material, seg = 48, arc = Math.PI * 2) =>
  new THREE.Mesh(gg(`t${r},${t},${seg},${arc}`, () => new THREE.TorusGeometry(r, t, 10, seg, arc)), m);

/** Rod between two points. */
export function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg = 8) {
  const len = a.distanceTo(b);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return mesh;
}
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function gear(r: number, teeth: number, thick: number, m: THREE.Material) {
  const g = gg(`g${r},${teeth},${thick}`, () => {
    const s = new THREE.Shape();
    const inner = r * 0.86;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.25) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.75) / teeth) * Math.PI * 2;
      const p = (a: number, rad: number) => [Math.cos(a) * rad, Math.sin(a) * rad] as const;
      if (i === 0) s.moveTo(...p(a0, inner));
      s.lineTo(...p(a1, r));
      s.lineTo(...p(a2, r));
      s.lineTo(...p(a3, inner));
      s.lineTo(...p(((i + 1) / teeth) * Math.PI * 2, inner));
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, r * 0.18, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const geom = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 });
    geom.translate(0, 0, -thick / 2);
    return geom;
  });
  return new THREE.Mesh(g, m);
}

export function wheel(r: number, spokes: number, rimT: number, rimM: THREE.Material, spokeM: THREE.Material, hubR = r * 0.12) {
  const g = new THREE.Group();
  g.add(tor(r, rimT, rimM, 40));
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    g.add(rod(v(0, 0, 0), v(Math.cos(a) * r, Math.sin(a) * r, 0), rimT * 0.45, spokeM, 6));
  }
  g.add(at(cyl(hubR, hubR, rimT * 4, spokeM, 16), [0, 0, 0], [Math.PI / 2, 0, 0]));
  return g;
}

/** Scales and recentres an object so its largest dimension equals `size` and its base sits at y=0. */
export function fit(obj: THREE.Object3D, size: number) {
  const b = new THREE.Box3().setFromObject(obj);
  const s = new THREE.Vector3();
  b.getSize(s);
  const k = size / Math.max(s.x, s.y, s.z);
  const wrapper = new THREE.Group();
  wrapper.add(obj);
  const c = new THREE.Vector3();
  b.getCenter(c);
  obj.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
  wrapper.scale.setScalar(k);
  return { wrapper, height: s.y * k, width: s.x * k, depth: s.z * k };
}

export type Updatable = THREE.Object3D & { userData: { update?: (t: number, dt: number) => void } };
export const onUpdate = (o: THREE.Object3D, f: (t: number, dt: number) => void) => {
  const prev = o.userData.update as ((t: number, dt: number) => void) | undefined;
  o.userData.update = prev ? (t: number, dt: number) => (prev(t, dt), f(t, dt)) : f;
  return o;
};
