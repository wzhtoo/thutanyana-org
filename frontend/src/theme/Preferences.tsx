import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import type { Locale } from '../types';
import { translations } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';
import { createSiteTheme } from './theme';

function read(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
const PreferencesContext = createContext({
  locale: 'en' as Locale,
  setLocale: (_v: Locale) => {},
  dark: false,
  toggleTheme: () => {},
  t: (key: TranslationKey) => translations.en[key],
});
export function Preferences({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const value = read('tn-locale', 'en');
    return value === 'my' || value === 'zh' ? value : 'en';
  });
  // Preserve the previous dark-mode preference during the palette change.
  const [dark, setDark] = useState(() =>
    ['ocean', 'warm-dark'].includes(read('tn-theme', 'light')),
  );
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem('tn-locale', locale);
    } catch {
      /* Storage may be disabled. */
    }
  }, [locale]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'warm-dark' : 'light';
    try {
      localStorage.setItem('tn-theme', dark ? 'warm-dark' : 'light');
    } catch {}
  }, [dark]);
  const theme = useMemo(() => createSiteTheme(dark, locale), [dark, locale]);
  const value = {
    locale,
    setLocale,
    dark,
    toggleTheme: () => setDark((v) => !v),
    t: (key: TranslationKey) => translations[locale][key],
  };
  return (
    <PreferencesContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </PreferencesContext.Provider>
  );
}
export const usePreferences = () => useContext(PreferencesContext);
