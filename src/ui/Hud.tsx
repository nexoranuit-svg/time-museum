import { useEffect, useRef, useState } from 'react';
import type { Exhibit, Lang, WorldId } from '../content/types';
import type { Near } from '../engine/Engine';
import { hallById, hallsOf } from '../content';
import { useLang, useT } from '../i18n/useT';
import { Icon } from './Icon';
import { LangSwitch } from './Welcome';

const BASE = import.meta.env.BASE_URL;

export function TopBar(p: {
  world: WorldId | 'tunnel';
  lang: Lang;
  setLang: (l: Lang) => void;
  muted: boolean;
  toggleMute: () => void;
  onWorld: (w: WorldId) => void;
  onHall: (id: string) => void;
  onCatalogue: () => void;
  onHelp: () => void;
  onAbout: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [hallsOpen, setHallsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inTunnel = p.world === 'tunnel';
  const w: WorldId = p.world === 'tunnel' ? 'past' : p.world;

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setHallsOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, []);

  return (
    <header className="topbar" ref={ref}>
      <button className="brand" onClick={p.onAbout} title={t.about}>
        <img src={`${BASE}brandak/logo.svg`} alt="" width={34} height={34} />
        <span className="brand-name">TIME MUSEUM</span>
      </button>

      <div className="world-switch" role="tablist" aria-label="World">
        {(['past', 'future'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={p.world === id}
            className={`ws-${id} ${p.world === id ? 'on' : ''}`}
            onClick={() => p.onWorld(id)}
            disabled={inTunnel}
            title={p.world === id ? '' : id === 'future' ? t.portalOpen : t.portalReturn}
          >
            <Icon name={id} size={18} />
            <span>{id === 'past' ? t.past : t.future}</span>
          </button>
        ))}
      </div>

      <nav className="top-actions">
        <div className="dropdown">
          <button className="tb-btn" onClick={() => setHallsOpen((v) => !v)} aria-expanded={hallsOpen} disabled={inTunnel}>
            <Icon name="halls" /> <span className="lbl">{w === 'past' ? t.halls : t.sectors}</span>
          </button>
          {hallsOpen && !inTunnel && (
            <ul className="menu" role="menu">
              {hallsOf(w as WorldId).map((h, i) => (
                <li key={h.id}>
                  <button role="menuitem" onClick={() => { p.onHall(h.id); setHallsOpen(false); }}>
                    <Icon name={h.icon} size={18} />
                    <span>
                      <b>{w === 'past' ? `${['I', 'II', 'III', 'IV', 'V'][i]} · ` : ''}{h.name[lang]}</b>
                      <small>{h.tagline[lang]}</small>
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <button role="menuitem" className="menu-portal" onClick={() => { p.onHall('portal'); setHallsOpen(false); }}>
                  <Icon name="portal" size={18} />
                  <span><b>{w === 'past' ? t.portalOpen : t.portalReturn}</b></span>
                </button>
              </li>
            </ul>
          )}
        </div>
        <button className="tb-btn" onClick={p.onCatalogue}>
          <Icon name="catalogue" /> <span className="lbl">{t.catalogue}</span>
        </button>
        <button className="tb-btn icon-only hide-sm" onClick={p.onHelp} title={t.help} aria-label={t.help}>
          <Icon name="help" />
        </button>
        <button className="tb-btn icon-only hide-sm" onClick={p.toggleMute} title={p.muted ? t.soundOff : t.soundOn} aria-label={p.muted ? t.soundOff : t.soundOn} aria-pressed={!p.muted}>
          <Icon name={p.muted ? 'sound-off' : 'sound-on'} />
        </button>
        <span className="hide-sm"><LangSwitch lang={p.lang} setLang={p.setLang} compact /></span>
        <div className="dropdown show-sm">
          <button className="tb-btn icon-only" onClick={() => setMenuOpen((v) => !v)} aria-label={t.language} aria-expanded={menuOpen}>
            <Icon name="lang" />
          </button>
          {menuOpen && (
            <div className="menu menu-mini">
              <LangSwitch lang={p.lang} setLang={(l) => { p.setLang(l); }} />
              <button onClick={() => { p.onHelp(); setMenuOpen(false); }}><Icon name="help" size={18} /> {t.help}</button>
              <button onClick={() => { p.onAbout(); setMenuOpen(false); }}><Icon name="about" size={18} /> {t.about}</button>
              <button onClick={p.toggleMute}><Icon name={p.muted ? 'sound-off' : 'sound-on'} size={18} /> {p.muted ? t.soundOff : t.soundOn}</button>
            </div>
          )}
        </div>
        <button className="tb-btn icon-only hide-sm" onClick={p.onAbout} title={t.about} aria-label={t.about}>
          <Icon name="about" />
        </button>
      </nav>
    </header>
  );
}

export function HallChip({ world, hall, visited, total, onPortal, onPassport }: { world: WorldId; hall: string | null; visited: number; total: number; onPortal: () => void; onPassport: () => void }) {
  const t = useT();
  const lang = useLang();
  const h = hall && hall !== 'portal' ? hallById(hall) : null;
  return (
    <div className="hall-chip" aria-live="polite">
      <div className="hall-icon">
        <Icon name={h ? h.icon : 'portal'} size={22} />
      </div>
      <div className="hall-text">
        <small>{world === 'past' ? t.pastLong : t.futureLong}</small>
        <b>{h ? h.name[lang] : hall === 'portal' ? (world === 'past' ? t.portalOpen : t.portalReturn) : t.brand}</b>
        <button className="visited" onClick={onPassport} title={t.passport}>
          <span className="vbar"><span style={{ width: `${(visited / total) * 100}%` }} /></span>
          {t.visited} {visited} {t.of} {total} · <u>{t.passport}</u>
        </button>
      </div>
      {hall !== 'portal' && (
        <button className="chip-portal" onClick={onPortal} title={world === 'past' ? t.goPortal : t.portalReturn}>
          <Icon name="portal" size={18} />
          <span>{world === 'past' ? t.goPortal : t.portalReturn}</span>
        </button>
      )}
    </div>
  );
}

export function Prompt(p: {
  near: Near;
  nearEx?: Exhibit;
  hoverEx?: Exhibit;
  world: WorldId;
  touch: boolean;
  onInspect: (id: string) => void;
  onPortal: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setHint(false), 9000);
    return () => clearTimeout(id);
  }, []);

  if (p.near?.type === 'portal') {
    return (
      <div className="prompt">
        <button className="prompt-portal" onClick={p.onPortal}>
          <Icon name="portal" size={26} />
          <span>
            <b>{p.world === 'past' ? t.portalOpen : t.portalReturn}</b>
            <small>{p.touch ? t.inspectTap : t.portalPrompt}</small>
          </span>
        </button>
      </div>
    );
  }
  const ex = p.nearEx ?? p.hoverEx;
  if (ex) {
    return (
      <div className="prompt">
        <button className="prompt-ex" onClick={() => p.onInspect(ex.id)}>
          <span className="year">{ex.year}</span>
          <span>
            <b>{ex.title[lang]}</b>
            <small>{p.touch ? t.inspectTap : t.inspectKey}</small>
          </span>
          <Icon name="eye" size={22} />
        </button>
      </div>
    );
  }
  return hint ? <div className="prompt hint">{p.touch ? t.walkHintTouch : t.walkHint}</div> : null;
}

export function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const update = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    const R = r.width / 2;
    let x = (e.clientX - (r.left + R)) / R, y = (e.clientY - (r.top + R)) / R;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    setKnob({ x, y });
    onMove(x, y);
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };
  return (
    <div
      className="joystick"
      ref={base}
      onPointerDown={(e) => { active.current = e.pointerId; (e.target as HTMLElement).setPointerCapture(e.pointerId); update(e); }}
      onPointerMove={(e) => active.current === e.pointerId && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-hidden="true"
    >
      <Icon name="joystick" size={20} className="joy-ico" />
      <div className="knob" style={{ transform: `translate(${knob.x * 36}px, ${knob.y * 36}px)` }} />
    </div>
  );
}

export function TunnelHud({ info, onBoost }: { info: { year: number; progress: number; dir: 'forward' | 'back' }; onBoost: (b: boolean) => void }) {
  const t = useT();
  return (
    <div
      className={`tunnel-hud ${info.dir}`}
      onPointerDown={() => onBoost(true)}
      onPointerUp={() => onBoost(false)}
      onPointerCancel={() => onBoost(false)}
      onPointerLeave={() => onBoost(false)}
    >
      <div className="tunnel-top">
        <small>{info.dir === 'forward' ? t.arrivingFuture : t.arrivingPast}</small>
        <b>{t.tunnelTitle}</b>
      </div>
      <div className="tunnel-year" aria-live="off">{info.year}</div>
      <div className="tunnel-bottom">
        <div className="tbar"><span style={{ width: `${info.progress * 100}%` }} /></div>
        <small><Icon name="touch" size={14} /> {t.tunnelHold}</small>
      </div>
    </div>
  );
}
