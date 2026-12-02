/**
 * Registry of every Brandak design used by the app.
 * Source: the official Brandak "Nuit de l'Info · Défi kit" pack, generated for the
 * TIME MUSEUM brand (logo, name, gold/blue palette) and exported from brandak.app.
 */
const B = `${import.meta.env.BASE_URL}brandak/`;
const K = B + 'kit/';

export const BRANDAK = {
  logo: B + 'logo.svg',
  appIcon: K + 'app-icon-192.png',
  welcome: B + 'welcome.svg',
  splash: K + 'splash.webp',
  icons: B + 'icons.svg',
  onboarding: [K + 'onboarding-welcome.webp', K + 'onboarding-explore.webp', K + 'onboarding-inspect.webp', K + 'onboarding-portal.webp'],
  help: { desktop: K + 'help-tips.webp', mobile: K + 'help-touch.webp', portal: K + 'help-steps.webp' },
  empty: K + 'empty-search.webp',
  notFound: K + 'error-404.webp',
  error: K + 'error-500.webp',
  offline: K + 'offline.webp',
  sent: K + 'sent.webp',
  badgeFirst: K + 'badge-first.webp',
  trophy: K + 'trophy.webp',
  pattern: K + 'pattern.webp',
  about: { team: K + 'team.webp', mission: K + 'ideas.webp', how: K + 'data.webp' },
  shareFrame: B + 'share-frame.svg',
  og: B + 'og-image.png',
};

/** Designs shown in the About page gallery, with where each one is used. */
export const BRANDAK_USED: { src: string; en: string; fr: string; ar: string }[] = [
  { src: K + 'onboarding-welcome.webp', en: 'Onboarding · welcome', fr: 'Onboarding · accueil', ar: 'الجولة · الترحيب' },
  { src: K + 'onboarding-explore.webp', en: 'Onboarding · walk', fr: 'Onboarding · se déplacer', ar: 'الجولة · التجوّل' },
  { src: K + 'onboarding-inspect.webp', en: 'Onboarding · inspect', fr: 'Onboarding · examiner', ar: 'الجولة · المعاينة' },
  { src: K + 'onboarding-portal.webp', en: 'Onboarding · Time Portal', fr: 'Onboarding · Porte du Temps', ar: 'الجولة · البوابة' },
  { src: K + 'help-tips.webp', en: 'Help · computer', fr: 'Aide · ordinateur', ar: 'المساعدة · الحاسوب' },
  { src: K + 'help-touch.webp', en: 'Help · touch', fr: 'Aide · tactile', ar: 'المساعدة · اللمس' },
  { src: K + 'help-steps.webp', en: 'Help · portal', fr: 'Aide · portail', ar: 'المساعدة · البوابة' },
  { src: K + 'empty-search.webp', en: 'Empty search', fr: 'Recherche vide', ar: 'بحث بلا نتائج' },
  { src: K + 'error-404.webp', en: 'Unknown link (404)', fr: 'Lien inconnu (404)', ar: 'رابط غير موجود' },
  { src: K + 'error-500.webp', en: 'No 3D support', fr: 'Pas de 3D', ar: 'لا دعم للأبعاد الثلاثية' },
  { src: K + 'offline.webp', en: 'Offline banner', fr: 'Hors ligne', ar: 'انقطاع الاتصال' },
  { src: K + 'sent.webp', en: 'Link copied', fr: 'Lien copié', ar: 'تم نسخ الرابط' },
  { src: K + 'badge-first.webp', en: 'Passport · first stamp', fr: 'Passeport · premier tampon', ar: 'الجواز · الختم الأول' },
  { src: K + 'trophy.webp', en: 'Passport · all exhibits', fr: 'Passeport · tout vu', ar: 'الجواز · اكتمال الرحلة' },
  { src: K + 'team.webp', en: 'About · team', fr: 'À propos · équipe', ar: 'عن المشروع · الفريق' },
  { src: K + 'app-icon-192.png', en: 'App icon & favicon', fr: "Icône d'appli et favicon", ar: 'أيقونة التطبيق' },
  { src: B + 'og-image.png', en: 'Link preview (OG)', fr: 'Aperçu de lien (OG)', ar: 'معاينة الرابط' },
];
