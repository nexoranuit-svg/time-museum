import { useState } from 'react';
import { EXHIBITS, hallById } from '../content';
import { BRANDAK } from '../brandak';
import { STRINGS } from '../i18n/strings';
import { useLang, useT } from '../i18n/useT';
import { drawQR } from '../qr';
import type { Lang } from '../content/types';
import { Icon } from './Icon';

const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

/** Renders the passport as a 1080×1350 image (Brandak "Je participe à…" card, repurposed). */
async function renderPassport(name: string, visited: string[], lang: Lang) {
  await document.fonts?.ready;
  const t = STRINGS[lang];
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#24170d'); bg.addColorStop(0.55, '#120c08'); bg.addColorStop(1, '#071226');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  try {
    const pat = await load(BRANDAK.pattern);
    g.globalAlpha = 0.12;
    for (let y = 0; y < H; y += 540) for (let x = 0; x < W; x += 540) g.drawImage(pat, x, y, 540, 540);
    g.globalAlpha = 1;
    g.drawImage(await load(BRANDAK.shareFrame), 0, 0, W, H);
  } catch { /* optional */ }
  const rtl = lang === 'ar';
  try { g.drawImage(await load(BRANDAK.appIcon), W / 2 - 60, 80, 120, 120); } catch { /* optional */ }
  g.textAlign = 'center';
  g.direction = rtl ? 'rtl' : 'ltr';
  g.fillStyle = '#f3d48c';
  g.font = '700 52px "Cinzel", serif';
  g.fillText('TIME MUSEUM', W / 2, 260);
  const f = rtl ? '"Noto Kufi Arabic"' : '"Inter"';
  g.fillStyle = '#bfefff';
  g.font = `600 30px ${f}, sans-serif`;
  g.fillText(t.passport.toUpperCase(), W / 2, 310);
  g.fillStyle = '#ffffff';
  g.font = `700 64px ${rtl ? '"Noto Kufi Arabic"' : '"Cinzel"'}, serif`;
  g.fillText(name || t.passportNamePh, W / 2, 400);
  // stamps grid 5×5
  const cols = 5, size = 150, gap = 20, x0 = (W - (cols * size + (cols - 1) * gap)) / 2, y0 = 450;
  EXHIBITS.forEach((e, i) => {
    const x = x0 + (i % cols) * (size + gap), y = y0 + Math.floor(i / cols) * (size + gap);
    const got = visited.includes(e.id);
    const col = e.world === 'past' ? '#d6a64f' : '#58c8ff';
    g.beginPath();
    g.arc(x + size / 2, y + size / 2, size / 2 - 6, 0, Math.PI * 2);
    g.lineWidth = got ? 5 : 2;
    g.setLineDash(got ? [] : [8, 8]);
    g.strokeStyle = got ? col : 'rgba(255,255,255,0.25)';
    g.stroke();
    g.setLineDash([]);
    if (got) {
      g.fillStyle = e.world === 'past' ? 'rgba(214,166,79,0.16)' : 'rgba(88,200,255,0.16)';
      g.fill();
      g.fillStyle = col;
      g.font = `700 30px ${e.world === 'past' ? '"Cinzel"' : '"Exo 2"'}, serif`;
      g.fillText(e.year.replace('c. ', ''), x + size / 2, y + size / 2 + 4);
      g.font = `500 16px ${f}, sans-serif`;
      g.fillStyle = '#e9dcc0';
      const nm = hallById(e.hall).name[lang];
      g.fillText(nm.length > 18 ? nm.slice(0, 17) + '…' : nm, x + size / 2, y + size / 2 + 34);
    }
  });
  const n = visited.filter((v) => EXHIBITS.some((e) => e.id === v)).length;
  g.fillStyle = '#f3d48c';
  g.font = `700 34px ${f}, sans-serif`;
  g.fillText(`${n} / ${EXHIBITS.length}`, W / 2, 1335 - 120);
  drawQR(g, `${location.origin}${location.pathname}`, W - 70 - 110, H - 70 - 110, 110, '#1c1208', '#f3e7cf');
  if (n > 0) try { g.drawImage(await load(n === EXHIBITS.length ? BRANDAK.trophy : BRANDAK.badgeFirst), 70, H - 70 - 130, 130, 130); } catch { /* optional */ }
  return c.toDataURL('image/png');
}

export function Passport({ visited, onClose, onPick }: { visited: string[]; onClose: () => void; onPick: (id: string) => void }) {
  const t = useT();
  const lang = useLang();
  const [name, setName] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tm.name') || '""'); } catch { return ''; }
  });
  const [busy, setBusy] = useState(false);
  const count = visited.filter((v) => EXHIBITS.some((e) => e.id === v)).length;
  const save = (v: string) => {
    setName(v);
    try { localStorage.setItem('tm.name', JSON.stringify(v)); } catch { /* noop */ }
  };
  const download = async () => {
    setBusy(true);
    const url = await renderPassport(name, visited, lang);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'time-museum-passport.png';
    a.click();
    setBusy(false);
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal passport" role="dialog" aria-modal="true" aria-label={t.passport} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2><Icon name="past" size={22} /> {t.passport}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.close} autoFocus><Icon name="close" /></button>
        </div>
        <div className="pp-body">
          <div className="pp-card" style={{ backgroundImage: `linear-gradient(160deg, rgba(40,26,12,.88), rgba(7,18,38,.92)), url(${BRANDAK.pattern})` }}>
            <img src={BRANDAK.appIcon} alt="" width={64} height={64} className="pp-icon" />
            <small>TIME MUSEUM · {t.passport}</small>
            <input className="pp-name" value={name} onChange={(e) => save(e.target.value)} placeholder={t.passportNamePh} aria-label={t.passportName} maxLength={28} />
            <div className="pp-progress"><span style={{ width: `${(count / EXHIBITS.length) * 100}%` }} /></div>
            <b className="pp-count" dir="ltr">{count} / {EXHIBITS.length}</b>
            {count > 0 && (
              <div className="pp-award">
                <img src={count === EXHIBITS.length ? BRANDAK.trophy : BRANDAK.badgeFirst} alt="" width={110} height={110} />
                <b>{count === EXHIBITS.length ? t.badgeAll : t.badgeFirst}</b>
              </div>
            )}
            <p className="pp-note">{count === EXHIBITS.length ? t.passportDone : count === 0 ? t.passportEmpty : t.passportSub}</p>
          </div>
          <div className="pp-stamps">
            {EXHIBITS.map((e) => {
              const got = visited.includes(e.id);
              return (
                <button key={e.id} className={`stamp ${e.world} ${got ? 'got' : ''}`} onClick={() => onPick(e.id)} title={e.title[lang]}>
                  <Icon name={hallById(e.hall).icon} size={20} />
                  <span>{got ? e.year.replace('c. ', '') : '?'}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn accent big" onClick={download} disabled={busy}>
            <Icon name="download" size={18} /> {t.download}
          </button>
        </div>
      </div>
    </div>
  );
}
