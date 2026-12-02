import { useState } from 'react';
import { BRANDAK } from '../brandak';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** First-visit tutorial built on the Brandak onboarding screens. */
export function Onboarding({ onDone, touch }: { onDone: () => void; touch: boolean }) {
  const t = useT();
  const [i, setI] = useState(0);
  const steps = t.onboarding;
  const imgs = touch ? BRANDAK.onboardingTouch : BRANDAK.onboarding;
  const last = i === steps.length - 1;
  return (
    <div className="modal-backdrop onboarding-backdrop">
      <div className="modal onboarding" role="dialog" aria-modal="true" aria-labelledby="ob-title">
        <div className="ob-art">
          {imgs.map((src, k) => (
            <img key={k} src={src} alt="" className={k === i ? 'on' : ''} />
          ))}
          <button className="ob-skip" onClick={onDone}>{t.skip}</button>
        </div>
        <div className="ob-body">
          <small className="ob-step">{t.step} {i + 1} / {steps.length}</small>
          <h2 id="ob-title">{steps[i].title}</h2>
          <p>{steps[i].text}</p>
          <div className="ob-dots" role="tablist">
            {steps.map((_, k) => (
              <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`${t.step} ${k + 1}`} aria-selected={k === i} role="tab" />
            ))}
          </div>
          <div className="ob-actions">
            {i > 0 && (
              <button className="btn ghost" onClick={() => setI(i - 1)}>
                <Icon name="prev" size={18} className="flip-rtl" /> {t.prev}
              </button>
            )}
            <button className="btn accent big" onClick={() => (last ? onDone() : setI(i + 1))} autoFocus>
              {last ? <><Icon name="portal" size={20} /> {t.start}</> : <>{t.next} <Icon name="next" size={18} className="flip-rtl" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
