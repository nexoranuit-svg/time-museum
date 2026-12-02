import type { L } from './types';

/**
 * Project team shown on the About page.
 * Edit names here — every entry is rendered automatically.
 */
export const TEAM_NAME = 'Nexora';

export const TEAM: { name: string; role: L; initials: string }[] = [
  { name: 'Nexora — Direction', initials: 'ND', role: { en: 'Project lead & museum curation', fr: 'Direction du projet et commissariat', ar: 'قيادة المشروع والتنسيق المتحفي' } },
  { name: 'Nexora — 3D', initials: '3D', role: { en: '3D architecture & real-time rendering', fr: 'Architecture 3D et rendu temps réel', ar: 'العمارة ثلاثية الأبعاد والعرض الآني' } },
  { name: 'Nexora — Research', initials: 'R', role: { en: 'Historical research & fact-checking', fr: 'Recherche historique et vérification', ar: 'البحث التاريخي والتحقق' } },
  { name: 'Nexora — Design', initials: 'UX', role: { en: 'Brand, UI design & Brandak integration', fr: 'Identité, design UI et intégration Brandak', ar: 'الهوية وتصميم الواجهة ودمج براندك' } },
];
