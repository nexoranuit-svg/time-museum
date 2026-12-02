import { EXHIBITS } from '../content';
import { TEAM, TEAM_NAME } from '../content/team';
import { useLang, useT } from '../i18n/useT';
import { Icon } from './Icon';
import { BRANDAK, BRANDAK_USED } from '../brandak';

const BASE = import.meta.env.BASE_URL;

export function About({ onClose }: { onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const past = EXHIBITS.filter((e) => e.world === 'past').length;
  const future = EXHIBITS.length - past;
  return (
    <div className="about" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div className="about-inner">
        <header className="about-hero">
          <button className="btn ghost about-back" onClick={onClose} autoFocus>
            <Icon name="prev" size={18} className="flip-rtl" /> {t.aboutBack}
          </button>
          <img src={`${BASE}brandak/logo.svg`} alt="" width={84} height={84} />
          <h1 id="about-title">{t.aboutTitle}</h1>
          <p className="about-sub">{t.subtitle}</p>
          <p className="about-intro">{t.aboutIntro}</p>
          <div className="about-stats">
            <div><b>{past}</b><span>{t.documented}</span></div>
            <div><b>{future}</b><span>{t.speculative}</span></div>
            <div><b>3</b><span>{t.language}</span></div>
            <div><b>11</b><span>{t.halls}</span></div>
          </div>
        </header>

        <section className="about-sec">
          <div className="about-split">
            <img src={BRANDAK.about.mission} alt="" width={180} height={180} loading="lazy" />
            <div>
              <h2><Icon name="eye" size={20} /> {t.aboutMission}</h2>
              <p>{t.aboutMissionText}</p>
            </div>
          </div>
        </section>

        <section className="about-sec">
          <div className="about-split">
            <img src={BRANDAK.about.how} alt="" width={180} height={180} loading="lazy" />
            <div>
              <h2><Icon name="computing" size={20} /> {t.aboutHow}</h2>
              <ul className="about-list">{t.aboutHowItems.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </div>
        </section>

        <section className="about-sec">
          <div className="about-team-head">
            <img src={BRANDAK.about.team} alt="" width={120} height={120} loading="lazy" />
            <h2><Icon name="robot" size={20} /> {t.aboutTeam} — {TEAM_NAME}</h2>
          </div>
          <div className="team">
            {TEAM.map((m) => (
              <div className="member" key={m.name}>
                <span className="avatar">{m.initials}</span>
                <b>{m.name}</b>
                <small>{m.role[lang]}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="about-sec brandak">
          <h2><img src={`${BASE}brandak/logo.svg`} alt="" width={24} height={24} /> {t.aboutBrandak}</h2>
          <p>{t.aboutBrandakText}</p>
          <h3 className="bk-gallery-title">{t.brandakGallery} ({BRANDAK_USED.length})</h3>
          <div className="bk-gallery">
            {BRANDAK_USED.map((a) => (
              <figure key={a.src}>
                <img src={a.src} alt="" loading="lazy" />
                <figcaption>{a[lang]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
        <footer className="about-foot">© {new Date().getFullYear()} TIME MUSEUM · {TEAM_NAME} · Brandak Challenge</footer>
      </div>
    </div>
  );
}
