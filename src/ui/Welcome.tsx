import type { Lang } from '../content/types';
import { LANGS, STRINGS } from '../i18n/strings';
import { Icon } from './Icon';
import { BRANDAK } from '../brandak';

const BASE = import.meta.env.BASE_URL;

export function LangSwitch({ lang, setLang, compact }: { lang: Lang; setLang: (l: Lang) => void; compact?: boolean }) {
  return (
    <div className={`lang-switch ${compact ? 'compact' : ''}`} role="group" aria-label={STRINGS[lang].language}>
      {!compact && <Icon name="lang" size={18} />}
      {LANGS.map((l) => (
        <button key={l.id} className={l.id === lang ? 'on' : ''} onClick={() => setLang(l.id)} lang={l.id} aria-pressed={l.id === lang} title={l.label}>
          {compact ? l.short : l.label}
        </button>
      ))}
    </div>
  );
}

export function Welcome(props: {
  lang: Lang;
  setLang: (l: Lang) => void;
  progress: number;
  ready: boolean;
  noWebgl: boolean;
  onEnter: () => void;
  onCatalogue: () => void;
}) {
  const t = STRINGS[props.lang];
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="welcome-art" style={{ backgroundImage: `url(${BASE}brandak/welcome.svg)` }} aria-hidden="true" />
      <div className="welcome-glow" aria-hidden="true" />
      <div className="welcome-top">
        <span className="brandak-tag">Brandak Challenge</span>
        <LangSwitch lang={props.lang} setLang={props.setLang} />
      </div>
      <div className="welcome-body">
        <img src={BRANDAK.appIcon} alt="" className="welcome-logo" width={96} height={96} />
        <h1 id="welcome-title" className="welcome-title">TIME MUSEUM</h1>
        <p className="welcome-sub">{t.subtitle}</p>
        <p className="welcome-lead">{t.welcomeLead}</p>
        <div className="welcome-eras" aria-hidden="true">
          <span className="era past"><Icon name="past" size={18} />{t.past}</span>
          <span className="era-line" />
          <span className="era portal"><Icon name="portal" size={18} /></span>
          <span className="era-line future" />
          <span className="era future"><Icon name="future" size={18} />{t.future}</span>
        </div>
        {props.noWebgl && (
          <div className="welcome-warn"><img src={BRANDAK.error} alt="" width={120} height={120} /><p>{t.noWebgl}</p></div>
        )}
        <button className="btn-enter" onClick={props.onEnter} disabled={!props.ready}>
          {props.ready ? (
            <>
              <Icon name="portal" size={22} />
              {props.noWebgl ? t.catalogue : t.enter}
            </>
          ) : (
            <span className="loading">
              {t.loading}
              <span className="bar"><span style={{ width: `${Math.round(props.progress * 100)}%` }} /></span>
            </span>
          )}
        </button>
        {!props.noWebgl && (
          <button className="link-btn" onClick={props.onCatalogue}>
            <Icon name="catalogue" size={16} /> {t.catalogueOnly}
          </button>
        )}
        <p className="welcome-note"><Icon name="sound-on" size={14} /> {t.headphones}</p>
      </div>
    </section>
  );
}
