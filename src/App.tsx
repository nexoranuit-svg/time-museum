import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Engine, Near } from './engine/Engine';
import type { Lang, WorldId } from './content/types';
import { EXHIBITS, exhibitById, exhibitsOf } from './content';
import { LangContext } from './i18n/useT';
import { STRINGS } from './i18n/strings';
import { Welcome } from './ui/Welcome';
import { TopBar, HallChip, Prompt, Joystick, TunnelHud } from './ui/Hud';
import { InfoCard } from './ui/InfoCard';
import { Catalogue, HelpModal, ShareModal, NotFound } from './ui/Modals';
import { BRANDAK } from './brandak';
import { About } from './ui/About';
import { Onboarding } from './ui/Onboarding';
import { Passport } from './ui/Passport';

type Overlay = null | 'about' | 'help' | 'catalogue' | 'onboarding' | 'passport' | 'notfound';

const store = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem('tm.' + k);
      return v ? (JSON.parse(v) as T) : d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try { localStorage.setItem('tm.' + k, JSON.stringify(v)); } catch { /* private mode */ }
  },
};

function detectLang(): Lang {
  const saved = store.get<Lang | null>('lang', null);
  if (saved) return saved;
  const n = (navigator.language || 'en').slice(0, 2);
  return n === 'ar' ? 'ar' : n === 'fr' ? 'fr' : 'en';
}

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (h[0] === 'about') return { about: true } as const;
  if ((h[0] === 'past' || h[0] === 'future') && h[1] && exhibitById(h[1])) return { world: h[0] as WorldId, id: h[1] };
  if ((h[0] === 'past' || h[0] === 'future') && h[1]) return { world: h[0] as WorldId, missing: true } as const;
  if (h[0] === 'past' || h[0] === 'future') return { world: h[0] as WorldId };
  return {};
}

const hasWebGL = (() => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
})();

const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export default function App() {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const [entered, setEntered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [world, setWorld] = useState<WorldId | 'tunnel'>('past');
  const [hall, setHall] = useState<string | null>(null);
  const [near, setNear] = useState<Near>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [fade, setFade] = useState(0);
  const [tunnel, setTunnel] = useState<{ year: number; progress: number; dir: 'forward' | 'back' } | null>(null);
  const [muted, setMuted] = useState(() => store.get('muted', false));
  const [visited, setVisited] = useState<string[]>(() => store.get('visited', []));
  const [noWebgl] = useState(!hasWebGL);
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const deepLink = useRef(parseHash());
  const t = STRINGS[lang];

  /* ───── language ───── */
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    store.set('lang', l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `TIME MUSEUM — ${STRINGS[lang].subtitle}`;
    engineRef.current?.setLang(lang);
  }, [lang]);

  useEffect(() => {
    const r = () => setWide(window.innerWidth >= 900);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  /* ───── engine bootstrap (lazy-loaded so the welcome screen appears instantly) ───── */
  useEffect(() => {
    if (noWebgl || !canvasRef.current) return;
    let engine: Engine | null = null;
    let cancelled = false;
    import('./engine/Engine').then(({ Engine }) => {
      if (cancelled || !canvasRef.current) return;
      engine = new Engine(canvasRef.current, {
        onProgress: setProgress,
        onReady: () => setReady(true),
        onWorld: (w) => setWorld(w),
        onHall: setHall,
        onHover: setHover,
        onNear: setNear,
        onSelect: (id) => openExhibit(id),
        onFade: setFade,
        onTunnel: setTunnel,
        onFocus: () => {},
      }, lang);
      engine.sound.setMuted(store.get('muted', false));
      engineRef.current = engine;
      (window as any).__tm = engine;
      engine.init();
    });
    return () => {
      cancelled = true;
      engine?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ───── exhibit card ───── */
  const openExhibit = useCallback((id: string) => {
    const ex = exhibitById(id);
    if (!ex) return;
    setOverlay(null);
    setSelected(id);
    setVisited((v) => {
      if (v.includes(id)) return v;
      const n = [...v, id];
      store.set('visited', n);
      return n;
    });
    engineRef.current?.focusExhibit(id);
    history.replaceState(null, '', `#/${ex.world}/${id}`);
  }, []);

  const closeExhibit = useCallback(() => {
    setSelected(null);
    engineRef.current?.unfocus();
    history.replaceState(null, '', `#/${engineRef.current?.currentWorld ?? 'past'}`);
  }, []);

  // A selected exhibit from the other world: hide the card during the crossing
  const selectedEx = selected ? exhibitById(selected) : undefined;
  const showCard = !!selectedEx && world === selectedEx.world && fade < 0.5;

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    if (!showCard) e.setViewShift(0, 0);
    else if (wide) e.setViewShift((lang === 'ar' ? -1 : 1) * 215, 0);
    else e.setViewShift(0, Math.min(window.innerHeight * 0.64, 620) * 0.42);
  }, [showCard, wide, lang]);

  useEffect(() => {
    if (world === 'tunnel') setNear(null);
    if (world !== 'tunnel' && entered) history.replaceState(null, '', selected ? location.hash : `#/${world}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world]);

  /* ───── entering ───── */
  const enter = useCallback(async () => {
    const e = engineRef.current;
    e?.sound.unlock();
    setEntered(true);
    const dl = deepLink.current;
    if ('about' in dl) setOverlay('about');
    else if ('missing' in dl) setOverlay('notfound');
    else if (!store.get('helpSeen', false)) setOverlay('onboarding');
    if (e && 'world' in dl && dl.world) {
      if (dl.world !== 'past') await e.teleport(dl.world);
      if ('id' in dl && dl.id) setTimeout(() => openExhibit(dl.id!), 400);
    }
  }, [openExhibit]);

  /* ───── keyboard ───── */
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (shareId) setShareId(null);
      else if (overlay) closeOverlay();
      else if (selected) closeExhibit();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const closeOverlay = () => {
    if (overlay === 'help' || overlay === 'onboarding') store.set('helpSeen', true);
    if (overlay === 'about') history.replaceState(null, '', `#/${world === 'tunnel' ? 'past' : world}`);
    setOverlay(null);
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    store.set('muted', m);
    engineRef.current?.sound.setMuted(m);
  };

  const switchWorld = (w: WorldId) => {
    const e = engineRef.current;
    if (!e || world === 'tunnel' || w === world) return;
    setSelected(null);
    e.activatePortal();
  };

  const stepExhibit = (dir: 1 | -1) => {
    if (!selectedEx) return;
    const list = exhibitsOf(selectedEx.world);
    const i = list.findIndex((x) => x.id === selectedEx.id);
    openExhibit(list[(i + dir + list.length) % list.length].id);
  };

  const share = (id: string) => setShareId(id);

  const nearEx = near?.type === 'exhibit' ? exhibitById(near.id) : undefined;
  const hoverEx = hover ? exhibitById(hover) : undefined;
  const activeWorld: WorldId = world === 'tunnel' ? (tunnel?.dir === 'back' ? 'past' : 'future') : world;
  const visitedCount = useMemo(() => visited.filter((v) => EXHIBITS.some((e) => e.id === v)).length, [visited]);

  return (
    <LangContext.Provider value={lang}>
      <div className="app" data-world={world} data-entered={entered}>
        {!noWebgl && <canvas ref={canvasRef} className="stage" aria-label={t.brand} />}

        {entered && !noWebgl && (
          <>
            <TopBar
              world={world}
              lang={lang}
              setLang={setLang}
              muted={muted}
              toggleMute={toggleMute}
              onWorld={switchWorld}
              onHall={(id) => { setSelected(null); engineRef.current?.goToHall(id); }}
              onCatalogue={() => setOverlay('catalogue')}
              onHelp={() => setOverlay('help')}
              onAbout={() => { setOverlay('about'); history.replaceState(null, '', '#/about'); }}
            />
            {world !== 'tunnel' && (
              <HallChip world={world} hall={hall} visited={visitedCount} total={EXHIBITS.length} onPortal={() => engineRef.current?.activatePortal()} onPassport={() => setOverlay('passport')} />
            )}
            {world !== 'tunnel' && !selected && !overlay && (
              <Prompt
                near={near}
                nearEx={nearEx}
                hoverEx={hoverEx}
                world={world}
                touch={isTouch}
                onInspect={(id) => openExhibit(id)}
                onPortal={() => engineRef.current?.activatePortal()}
              />
            )}
            {isTouch && world !== 'tunnel' && !selected && !overlay && <Joystick onMove={(x, y) => engineRef.current?.setJoystick(x, y)} />}
            {world === 'tunnel' && tunnel && (
              <TunnelHud info={tunnel} onBoost={(b) => engineRef.current?.setBoost(b)} />
            )}
            {showCard && selectedEx && (
              <InfoCard
                ex={selectedEx}
                visited={visited.includes(selectedEx.id)}
                onClose={closeExhibit}
                onPrev={() => stepExhibit(-1)}
                onNext={() => stepExhibit(1)}
                onShare={() => share(selectedEx.id)}
                touch={isTouch}
              />
            )}
          </>
        )}

        <div className="fade" style={{ opacity: fade, background: activeWorld === 'future' ? '#eaf8ff' : '#fff6e6' }} />

        {!entered && (
          <Welcome
            lang={lang}
            setLang={setLang}
            progress={noWebgl ? 1 : progress}
            ready={ready || noWebgl}
            noWebgl={noWebgl}
            onEnter={noWebgl ? () => { setEntered(true); setOverlay('catalogue'); } : enter}
            onCatalogue={() => { setEntered(true); setOverlay('catalogue'); }}
          />
        )}

        {overlay === 'catalogue' && (
          <Catalogue
            visited={visited}
            onClose={noWebgl ? undefined : closeOverlay}
            onPick={(id) => (noWebgl ? setSelected(id) : openExhibit(id))}
            onShare={share}
            standalone={noWebgl || !ready}
            onAbout={() => setOverlay('about')}
          />
        )}
        {noWebgl && selectedEx && (
          <div className="modal-backdrop" onClick={() => setSelected(null)}>
            <div onClick={(e) => e.stopPropagation()}>
              <InfoCard ex={selectedEx} visited onClose={() => setSelected(null)} onPrev={() => stepExhibit(-1)} onNext={() => stepExhibit(1)} onShare={() => share(selectedEx.id)} touch={isTouch} standalone />
            </div>
          </div>
        )}
        {overlay === 'help' && <HelpModal onClose={closeOverlay} touch={isTouch} />}
        {overlay === 'notfound' && <NotFound onClose={closeOverlay} onCatalogue={() => setOverlay('catalogue')} />}
        {!online && (
          <div className="offline-banner" role="status"><img src={BRANDAK.offline} alt="" width={40} height={40} /> {t.offline}</div>
        )}
        {overlay === 'onboarding' && <Onboarding onDone={closeOverlay} touch={isTouch} />}
        {overlay === 'passport' && <Passport visited={visited} onClose={closeOverlay} onPick={(id) => (noWebgl ? (setOverlay(null), setSelected(id)) : openExhibit(id))} />}
        {overlay === 'about' && <About onClose={noWebgl ? () => setOverlay('catalogue') : closeOverlay} />}
        {shareId && (
          <ShareModal
            id={shareId}
            snapshot={() => (engineRef.current && selected === shareId && !noWebgl ? engineRef.current.capture() : null)}
            onClose={() => setShareId(null)}
          />
        )}
      </div>
    </LangContext.Provider>
  );
}
