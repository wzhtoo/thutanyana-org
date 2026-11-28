import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import type { Locale } from '../types';
import { translations } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';
import { createSiteTheme } from './theme';
import { isLocale } from '../../../shared/contracts/content';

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
  t: (key: TranslationKey) => translations.en[key],
});
export function Preferences({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const value = read('tn-locale', 'en');
    return isLocale(value) ? value : 'en';
  });
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem('tn-locale', locale);
    } catch {
      /* Storage may be disabled. */
    }
  }, [locale]);
  useEffect(() => {
    // Retire the previous preference so returning visitors get the single brand theme.
    delete document.documentElement.dataset.theme;
    try {
      localStorage.removeItem('tn-theme');
    } catch {}
  }, []);
  const theme = useMemo(() => createSiteTheme(locale), [locale]);
  const value = {
    locale,
    setLocale,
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
