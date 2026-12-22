import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import type { Language } from '@shared/types.ts';

import { strings, type StringKey } from './strings';

const STORAGE_KEY = 'hooklab.language';

export type Translate = (key: StringKey, values?: Record<string, string | number>) => string;

type I18n = { language: Language; setLanguage: (language: Language) => void; t: Translate };

const I18nContext = createContext<I18n | null>(null);

const deviceLanguage = (): Language => (getLocales()[0]?.languageCode === 'es' ? 'es' : 'en');

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(deviceLanguage);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'es' || saved === 'en') setLanguageState(saved);
      })
      .catch(() => {}); // Without a saved choice, the device language is a good default.
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const t = useCallback<Translate>(
    (key, values) =>
      strings[language][key].replace(/\{(\w+)\}/g, (match, name) => String(values?.[name] ?? match)),
    [language],
  );

  return <I18nContext value={{ language, setLanguage, t }}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
