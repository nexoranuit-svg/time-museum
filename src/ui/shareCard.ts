import type { Exhibit, Lang } from '../content/types';
import { hallById } from '../content';
import { STRINGS } from '../i18n/strings';
import { drawQR } from '../qr';
import { BRANDAK } from '../brandak';


function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(' ');
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (g.measureText(t).width > maxW && cur) {
      out.push(cur);
      cur = w;
      if (out.length === maxLines) break;
    } else cur = t;
  }
  if (out.length < maxLines && cur) out.push(cur);
  if (out.length === maxLines && words.join(' ') !== out.join(' ')) out[maxLines - 1] = out[maxLines - 1].replace(/[\s,.;:]*$/, '') + '…';
  return out;
}

/**
 * Builds a 1080×1350 share card using the Brandak frame and emblem,
 * with a live snapshot of the exhibit rendered by the 3D engine.
 */
export async function renderShareCard(ex: Exhibit, lang: Lang, snapshot: string | null, url: string): Promise<string> {
  await document.fonts?.ready;
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const future = ex.world === 'future';
  const accent = future ? '#58c8ff' : '#d6a64f';
  const accent2 = future ? '#bfefff' : '#f3d48c';
  const rtl = lang === 'ar';
  const t = STRINGS[lang];

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, future ? '#071226' : '#24170d');
  bg.addColorStop(1, future ? '#020409' : '#0c0705');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // snapshot
  const px = 70, py = 170, pw = W - 140, ph = 640;
  g.save();
  g.beginPath();
  g.roundRect(px, py, pw, ph, 22);
  g.clip();
  g.fillStyle = '#000';
  g.fillRect(px, py, pw, ph);
  if (snapshot) {
    try {
      const img = await loadImage(snapshot);
      const k = Math.max(pw / img.width, ph / img.height);
      const iw = img.width * k, ih = img.height * k;
      g.drawImage(img, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih);
    } catch { /* keep black */ }
  }
  const vg = g.createLinearGradient(0, py + ph * 0.55, 0, py + ph);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.65)');
  g.fillStyle = vg;
  g.fillRect(px, py, pw, ph);
  g.restore();
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(px, py, pw, ph, 22);
  g.stroke();

  // Brandak frame + emblem
  try {
    const frame = await loadImage(BRANDAK.shareFrame);
    g.drawImage(frame, 0, 0, W, H);
  } catch { /* optional */ }
  try {
    const logo = await loadImage(BRANDAK.logo);
    g.drawImage(logo, rtl ? W - 70 - 84 : 70, 62, 84, 84);
  } catch { /* optional */ }

  g.direction = rtl ? 'rtl' : 'ltr';
  g.textAlign = rtl ? 'right' : 'left';
  const x = rtl ? W - 70 : 70;
  const xHead = rtl ? W - 70 - 104 : 70 + 104;
  g.fillStyle = accent2;
  g.font = '700 46px "Cinzel", serif';
  g.textBaseline = 'alphabetic';
  g.save();
  g.direction = 'ltr';
  g.textAlign = rtl ? 'right' : 'left';
  g.fillText('TIME MUSEUM', xHead, 108);
  g.restore();
  g.fillStyle = '#e9dcc0';
  g.font = `500 24px ${rtl ? '"Noto Kufi Arabic"' : '"Inter"'}, sans-serif`;
  g.fillText(t.subtitle, xHead, 142);

  // badge
  const badge = future ? t.speculative : t.documented;
  g.font = `700 24px ${rtl ? '"Noto Kufi Arabic"' : '"Inter"'}, sans-serif`;
  const bw = g.measureText(badge).width + 40;
  const bx = rtl ? W - 70 - bw : 70;
  g.fillStyle = future ? 'rgba(88,200,255,0.15)' : 'rgba(214,166,79,0.15)';
  g.strokeStyle = accent;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(bx, 840, bw, 46, 23);
  g.fill();
  g.stroke();
  g.fillStyle = accent2;
  g.fillText(badge, rtl ? W - 90 : 90, 872);

  // year + hall
  g.font = `700 30px ${future ? '"Exo 2"' : '"Cinzel"'}, serif`;
  g.fillStyle = accent;
  const meta = `${ex.year}  ·  ${hallById(ex.hall).name[lang]}`;
  g.fillText(meta, x, 940, W - 140 - 150);

  // title
  g.fillStyle = '#ffffff';
  g.font = `700 ${rtl ? 60 : 64}px ${rtl ? '"Noto Kufi Arabic"' : future ? '"Exo 2"' : '"Cinzel"'}, serif`;
  const titleLines = wrap(g, ex.title[lang], W - 140, 2);
  titleLines.forEach((l, i) => g.fillText(l, x, 1018 + i * 72));
  let y = 1018 + titleLines.length * 72 + 4;

  // impact
  g.fillStyle = '#d9d2c4';
  g.font = `400 30px ${rtl ? '"Noto Naskh Arabic"' : '"Inter"'}, sans-serif`;
  wrap(g, ex.impact[lang], W - 140, 3).forEach((l, i) => g.fillText(l, x, y + i * 42));

  // QR code to open the exhibit
  drawQR(g, url, rtl ? 70 : W - 70 - 120, 840, 120, '#1c1208', future ? '#bfefff' : '#f3e7cf');

  // footer
  g.fillStyle = accent;
  g.fillRect(70, H - 118, W - 140, 2);
  g.save();
  g.direction = 'ltr';
  g.textAlign = 'center';
  g.fillStyle = '#bdb3a0';
  g.font = '500 24px "Inter", sans-serif';
  g.fillText(url.replace(/^https?:\/\//, ''), W / 2, H - 76);
  g.restore();

  return c.toDataURL('image/png');
}
