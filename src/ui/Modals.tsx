import { useEffect, useMemo, useState } from 'react';
import { EXHIBITS, exhibitById, hallsOf } from '../content';
import type { WorldId } from '../content/types';
import { useLang, useT } from '../i18n/useT';
import { Icon } from './Icon';
import { renderShareCard } from './shareCard';
import { BRANDAK } from '../brandak';


function Modal({ title, icon, onClose, children, className = '' }: { title: string; icon: string; onClose?: () => void; children: React.ReactNode; className?: string }) {
  const t = useT();
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2><Icon name={icon} size={22} /> {title}</h2>
          {onClose && (
            <button className="icon-btn" onClick={onClose} aria-label={t.close} autoFocus>
              <Icon name="close" />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

/* ───────────── Collection / catalogue ───────────── */
export function Catalogue(p: {
  visited: string[];
  onClose?: () => void;
  onPick: (id: string) => void;
  onShare: (id: string) => void;
  standalone: boolean;
  onAbout: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | WorldId>('all');
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const results = useMemo(() => {
    const n = norm(q.trim());
    return EXHIBITS.filter(
      (e) =>
        (filter === 'all' || e.world === filter) &&
        (!n || norm(`${e.title[lang]} ${e.year} ${e.people[lang]} ${e.place[lang]} ${e.title.en}`).includes(n)),
    );
  }, [q, filter, lang]);

  return (
    <Modal title={t.catalogue} icon="catalogue" onClose={p.onClose} className="catalogue">
      <div className="cat-tools">
        <label className="search">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.search} />
        </label>
        <div className="seg" role="tablist">
          {(['all', 'past', 'future'] as const).map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)} role="tab" aria-selected={filter === f}>
              {f !== 'all' && <Icon name={f} size={16} />} {f === 'all' ? t.all : f === 'past' ? t.past : t.future}
            </button>
          ))}
        </div>
      </div>
      <div className="cat-scroll">
        {(['past', 'future'] as const).map((w) =>
          hallsOf(w).map((h) => {
            const items = results.filter((e) => e.hall === h.id);
            if (!items.length) return null;
            return (
              <section key={h.id} className={`cat-hall ${w}`}>
                <h3><Icon name={h.icon} size={18} /> {h.name[lang]} <small>{h.tagline[lang]}</small></h3>
                <div className="cat-grid">
                  {items.map((e) => (
                    <article key={e.id} className={`cat-item ${w}`}>
                      <button className="cat-main" onClick={() => p.onPick(e.id)}>
                        <span className="cat-year">{e.year}</span>
                        <b>{e.title[lang]}</b>
                        <small>{e.place[lang]}</small>
                        {p.visited.includes(e.id) && <span className="cat-seen" title={t.visited}><Icon name="eye" size={14} /></span>}
                      </button>
                      <div className="cat-actions">
                        <button onClick={() => p.onPick(e.id)}>{p.standalone ? t.open : t.showIn3D}</button>
                        <button onClick={() => p.onShare(e.id)} aria-label={t.share}><Icon name="share" size={16} /></button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          }),
        )}
        {!results.length && (
          <div className="empty">
            <img src={BRANDAK.empty} alt="" width={320} height={180} />
            <b>{t.noResults}</b>
            <p>{t.noResultsHint}</p>
            <button className="btn ghost" onClick={() => { setQ(''); setFilter('all'); }}><Icon name="close" size={16} /> {t.clearSearch}</button>
          </div>
        )}
        {p.standalone && (
          <button className="link-btn" onClick={p.onAbout}><Icon name="about" size={16} /> {t.about}</button>
        )}
      </div>
    </Modal>
  );
}

/* ───────────── Help ───────────── */
export function HelpModal({ onClose, touch }: { onClose: () => void; touch: boolean }) {
  const t = useT();
  const cards = [
    { key: 'd', title: t.helpDesktop, items: t.helpDesktopItems, img: BRANDAK.help.desktop, icon: 'keyboard' },
    { key: 'm', title: t.helpMobile, items: t.helpMobileItems, img: BRANDAK.help.mobile, icon: 'touch' },
    { key: 'p', title: t.helpPortal, items: t.helpPortalItems, img: BRANDAK.help.portal, icon: 'portal' },
  ];
  if (touch) cards.unshift(cards.splice(1, 1)[0]);
  return (
    <Modal title={t.helpTitle} icon="help" onClose={onClose} className="help">
      <div className="help-grid">
        {cards.map((c) => (
          <section key={c.key} className="help-card">
            <img src={c.img} alt="" width={320} height={180} loading="lazy" />
            <h3><Icon name={c.icon} size={18} /> {c.title}</h3>
            <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
      <div className="modal-foot">
        <button className="btn accent big" onClick={onClose}><Icon name="portal" size={20} /> {t.gotIt}</button>
      </div>
    </Modal>
  );
}

/* ───────────── Share ───────────── */
export function ShareModal({ id, snapshot, onClose }: { id: string; snapshot: () => string | null; onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const ex = exhibitById(id)!;
  const [img, setImg] = useState<string | null>(null);
  const [toast, setToast] = useState(false);
  const url = `${location.origin}${location.pathname}#/${ex.world}/${ex.id}`;

  useEffect(() => {
    let alive = true;
    const snap = snapshot() ?? BRANDAK.welcome;
    renderShareCard(ex, lang, snap, url).then((d) => alive && setImg(d));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, lang]);

  const fileName = `time-museum-${ex.id}.png`;
  const nativeShare = async () => {
    if (!img) return;
    try {
      const blob = await (await fetch(img)).blob();
      const file = new File([blob], fileName, { type: 'image/png' });
      const data: ShareData = { title: `TIME MUSEUM — ${ex.title[lang]}`, text: ex.impact[lang], url };
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ ...data, files: [file] });
      else await navigator.share(data);
    } catch { /* cancelled */ }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setToast(true);
    setTimeout(() => setToast(false), 1800);
  };

  return (
    <Modal title={t.shareTitle} icon="share" onClose={onClose} className="share">
      <div className="share-body">
        <div className="share-preview">{img ? <img src={img} alt={ex.title[lang]} /> : <div className="share-loading" />}</div>
        <div className="share-actions">
          <h3>{ex.title[lang]}</h3>
          <p>{ex.impact[lang]}</p>
          <a className={`btn accent ${img ? '' : 'disabled'}`} href={img ?? undefined} download={fileName} aria-disabled={!img}>
            <Icon name="download" size={18} /> {t.download}
          </a>
          {'share' in navigator && (
            <button className="btn ghost" onClick={nativeShare} disabled={!img}>
              <Icon name="share" size={18} /> {t.shareNative}
            </button>
          )}
          <button className="btn ghost" onClick={copy}>
            <Icon name="link" size={18} /> {t.copyLink}
          </button>
          <code className="share-url" dir="ltr">{url}</code>
          {toast && <div className="toast" role="status"><img src={BRANDAK.sent} alt="" width={28} height={28} /> {t.copied}</div>}
        </div>
      </div>
    </Modal>
  );
}

/* ───────────── 404: unknown exhibit link ───────────── */
export function NotFound({ onClose, onCatalogue }: { onClose: () => void; onCatalogue: () => void }) {
  const t = useT();
  return (
    <Modal title={t.notFoundTitle} icon="search" onClose={onClose} className="notfound">
      <div className="nf-body">
        <img src={BRANDAK.notFound} alt="" width={260} height={260} />
        <p>{t.notFoundText}</p>
        <button className="btn accent big" onClick={onCatalogue}><Icon name="catalogue" size={18} /> {t.catalogue}</button>
      </div>
    </Modal>
  );
}
