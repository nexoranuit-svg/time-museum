import { createContext, useContext } from 'react';
import type { Lang } from '../content/types';
import { STRINGS } from './strings';

export const LangContext = createContext<Lang>('en');
export const useLang = () => useContext(LangContext);
export const useT = () => STRINGS[useContext(LangContext)];
