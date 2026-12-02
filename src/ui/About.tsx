import { EXHIBITS } from '../content';
import { TEAM, TEAM_NAME } from '../content/team';
import { useLang, useT } from '../i18n/useT';
import { Icon } from './Icon';

const BASE = import.meta.env.BASE_URL;

const BRANDAK_ASSETS = [
  { icon: 'portal', file: 'welcome.svg', en: 'Welcome screen', fr: "Écran d'accueil", ar: 'شاشة الترحيب' },
  { icon: 'catalogue', file: 'icons.svg', en: 'Icon set (35 icons)', fr: "Jeu d'icônes (35)", ar: 'مجموعة الأيقونات (35)' },
  { icon: 'help', file: 'illustrations/', en: 'Help-screen illustrations', fr: "Illustrations d'aide", ar: 'رسوم شاشات المساعدة' },
  { icon: 'share', file: 'share-frame.svg', en: 'Share cards', fr: 'Cartes de partage', ar: 'بطاقات المشاركة' },
  { icon: 'link', file: 'og-image.png', en: 'Link-preview image', fr: "Image d'aperçu des liens", ar: 'صورة معاينة الروابط' },
  { icon: 'about', file: 'logo.svg', en: 'Emblem & favicon', fr: 'Emblème et favicon', ar: 'الشعار وأيقونة الموقع' },
] as const;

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
          <h2><Icon name="eye" size={20} /> {t.aboutMission}</h2>
          <p>{t.aboutMissionText}</p>
        </section>

        <section className="about-sec">
          <h2><Icon name="computing" size={20} /> {t.aboutHow}</h2>
          <ul className="about-list">{t.aboutHowItems.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>

        <section className="about-sec">
          <h2><Icon name="robot" size={20} /> {t.aboutTeam} — {TEAM_NAME}</h2>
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
          <div className="brandak-assets">
            {BRANDAK_ASSETS.map((a) => (
              <div className="asset" key={a.file}>
                <Icon name={a.icon} size={22} />
                <span>{a[lang]}</span>
                <code dir="ltr">brandak/{a.file}</code>
              </div>
            ))}
          </div>
          <img className="about-art" src={`${BASE}brandak/welcome.svg`} alt="" loading="lazy" />
        </section>
        <footer className="about-foot">© {new Date().getFullYear()} TIME MUSEUM · {TEAM_NAME} · Brandak Challenge</footer>
      </div>
    </div>
  );
}
