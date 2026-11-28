import { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import type { Locale } from '../types';
import { translations } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';
import { createSiteTheme } from './theme';
import { isLocale } from '../../../shared/contracts/content';
import { defaultThemeMode, normalizeThemeMode } from './appearance';
import type { ThemeMode } from './appearance';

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
  mode: defaultThemeMode,
  setThemeMode: (_mode: ThemeMode) => {},
  t: (key: TranslationKey) => translations.en[key],
});
export function Preferences({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() =>
    normalizeThemeMode(read('tn-theme', defaultThemeMode)),
  );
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
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem('tn-theme', mode);
    } catch {}
  }, [mode]);
  const theme = useMemo(() => createSiteTheme(locale, mode), [locale, mode]);
  const setThemeMode = useCallback((next: ThemeMode) => setMode(normalizeThemeMode(next)), []);
  // Appearance changes must not restart locale-dependent API polling or editor effects.
  const t = useCallback((key: TranslationKey) => translations[locale][key], [locale]);
  const value = useMemo(
    () => ({ locale, setLocale, mode, setThemeMode, t }),
    [locale, mode, setThemeMode, t],
  );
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
