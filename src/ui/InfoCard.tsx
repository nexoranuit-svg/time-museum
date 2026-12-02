import { useEffect, useRef } from 'react';
import type { Exhibit } from '../content/types';
import { hallById, exhibitsOf } from '../content';
import { useLang, useT } from '../i18n/useT';
import { Icon } from './Icon';

export function InfoCard(p: {
  ex: Exhibit;
  visited: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShare: () => void;
  touch: boolean;
  standalone?: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const { ex } = p;
  const hall = hallById(ex.hall);
  const future = ex.world === 'future';
  const list = exhibitsOf(ex.world);
  const idx = list.findIndex((e) => e.id === ex.id);
  const body = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [ex.id]);
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
  }, []);

  return (
    <aside className={`info-card ${future ? 'future' : 'past'} ${p.standalone ? 'standalone' : ''}`} aria-labelledby="ic-title" role="dialog">
      <div className="ic-head">
        <div className="ic-hall">
          <Icon name={hall.icon} size={18} />
          <span>{hall.name[lang]}</span>
          <span className="ic-count" dir="ltr">{idx + 1} / {list.length}</span>
        </div>
        <button className="icon-btn" onClick={p.onClose} aria-label={t.close} ref={closeBtn}>
          <Icon name="close" />
        </button>
      </div>
      <div className="ic-body" ref={body}>
        <span className={`badge ${future ? 'spec' : 'doc'}`}>{future ? t.speculative : t.documented}</span>
        <div className="ic-year">{ex.year}</div>
        <h2 id="ic-title" className="ic-title">{ex.title[lang]}</h2>

        <dl className="ic-meta">
          <div>
            <dt>{future ? t.context : t.place}</dt>
            <dd>{ex.place[lang]}</dd>
          </div>
          <div>
            <dt>{future ? t.fields : t.people}</dt>
            <dd>{ex.people[lang]}</dd>
          </div>
          {future && ex.readiness && (
            <div>
              <dt>{t.readiness}</dt>
              <dd className="readiness" aria-label={`${ex.readiness} / 5`}>
                {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= ex.readiness! ? 'on' : ''} />)}
              </dd>
            </div>
          )}
        </dl>

        <p className="ic-summary">{ex.summary[lang]}</p>

        <section className="ic-block">
          <h3>{t.whyMatters}</h3>
          <p>{ex.impact[lang]}</p>
        </section>
        <section className="ic-block fact">
          <h3>{t.didYouKnow}</h3>
          <p>{ex.fact[lang]}</p>
        </section>
        {ex.today && (
          <section className="ic-block today">
            <h3>{t.today}</h3>
            <p>{ex.today[lang]}</p>
          </section>
        )}
        {ex.sources && (
          <section className="ic-sources">
            <h3>{t.sources}</h3>
            <ul>
              {ex.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <Icon name="link" size={14} /> {s.label} — {decodeURIComponent(s.url.split('/').filter(Boolean).pop() || '').replace(/_/g, ' ')}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!p.standalone && !p.touch && <p className="ic-hint"><Icon name="mouse" size={14} /> {t.rotateHint}</p>}
      </div>
      <div className="ic-foot">
        <button className="btn ghost" onClick={p.onPrev}>
          <Icon name="prev" size={18} className="flip-rtl" /> {t.prev}
        </button>
        <button className="btn accent" onClick={p.onShare}>
          <Icon name="share" size={18} /> {t.share}
        </button>
        <button className="btn ghost" onClick={p.onNext}>
          {t.next} <Icon name="next" size={18} className="flip-rtl" />
        </button>
      </div>
    </aside>
  );
}
