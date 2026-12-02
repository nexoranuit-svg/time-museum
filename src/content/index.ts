import { PAST_EXHIBITS } from './exhibitsPast';
import { FUTURE_EXHIBITS } from './exhibitsFuture';
import type { Exhibit, WorldId } from './types';

export * from './types';
export * from './halls';

export const EXHIBITS: Exhibit[] = [...PAST_EXHIBITS, ...FUTURE_EXHIBITS];
export const exhibitById = (id: string) => EXHIBITS.find((e) => e.id === id);
export const exhibitsOf = (w: WorldId) => EXHIBITS.filter((e) => e.world === w);
