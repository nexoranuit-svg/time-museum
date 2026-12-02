export type Lang = 'en' | 'fr' | 'ar';
export type L = Record<Lang, string>;
export type WorldId = 'past' | 'future';

export interface Hall {
  id: string;
  world: WorldId;
  icon: string;
  name: L;
  tagline: L;
}

export interface Source {
  label: string;
  url: string;
}

export interface Exhibit {
  id: string;
  world: WorldId;
  hall: string;
  /** Short date label shown on placards ("1945", "c. 1450", "≈ 2045") */
  year: string;
  title: L;
  place: L;
  people: L;
  summary: L;
  impact: L;
  fact: L;
  /** Past exhibits: documented sources. */
  sources?: Source[];
  /** Future exhibits: what already exists today that this concept extrapolates from. */
  today?: L;
  /** Future exhibits: readiness 1–5 */
  readiness?: number;
}
