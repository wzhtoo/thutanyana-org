import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import type { Shadows } from '@mui/material/styles/shadows';
import type { Locale } from '../types';
import { translations } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';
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
    const v = read('tn-locale', 'en');
    return v === 'my' || v === 'zh' ? v : 'en';
  });
  const [dark, setDark] = useState(() => read('tn-theme', 'light') === 'ocean');
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem('tn-locale', locale);
    } catch {
      /* Private browsing can disable storage. */
    }
  }, [locale]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'ocean' : 'light';
    try {
      localStorage.setItem('tn-theme', dark ? 'ocean' : 'light');
    } catch {}
  }, [dark]);
  const theme = useMemo(
    () =>
      createTheme({
        shadows: ['none', ...Array(24).fill('0 8px 30px rgba(33,102,132,.14)')] as Shadows,
        palette: {
          mode: dark ? 'dark' : 'light',
          primary: {
            main: dark ? '#60d4ec' : '#087eae',
            contrastText: dark ? '#17485b' : '#ffffff',
          },
          secondary: { main: dark ? '#ffac7b' : '#ed601d' },
          background: {
            default: dark ? '#163e54' : '#ffffff',
            paper: dark ? '#214e64' : '#ffffff',
          },
          text: { primary: dark ? '#eefbff' : '#214252', secondary: dark ? '#bbd9e5' : '#5e7887' },
          divider: dark ? '#39677d' : '#dfedf2',
          common: { black: '#214252', white: '#ffffff' },
          action: {
            active: dark ? '#bbd9e5' : '#5e7887',
            hover: 'rgba(67,160,192,.08)',
            selected: 'rgba(67,160,192,.15)',
            disabled: dark ? '#96b8c9' : '#7b99a8',
            disabledBackground: 'rgba(67,160,192,.13)',
            focus: 'rgba(67,160,192,.16)',
          },
        },
        typography: {
          fontFamily:
            '"Inter", "Noto Sans Myanmar", "Myanmar Text", "PingFang SC", "Microsoft YaHei", Arial, sans-serif',
          fontSize: 14,
          h1: { fontWeight: 750, lineHeight: 1.13, letterSpacing: '-0.045em' },
          h2: { fontWeight: 720, lineHeight: 1.2, letterSpacing: '-0.035em' },
          h3: { fontWeight: 700, lineHeight: 1.3 },
          button: { fontWeight: 650, textTransform: 'none' },
          body1: { lineHeight: 1.85 },
          body2: { lineHeight: 1.7 },
        },
        shape: { borderRadius: 12 },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: { overflowX: 'hidden' },
              '*': { boxSizing: 'border-box' },
              '::selection': { backgroundColor: '#b0eff6', color: '#194b62' },
            },
          },
          MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
              root: { borderRadius: 7, padding: '11px 23px', fontSize: '0.9375rem' },
              outlined: { borderWidth: 1.5 },
            },
          },
          MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
          MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
          MuiBackdrop: { styleOverrides: { root: { backgroundColor: 'rgba(22,62,84,.55)' } } },
          MuiAlert: {
            styleOverrides: {
              standardInfo: {
                backgroundColor: dark ? '#295970' : '#edf7fc',
                color: dark ? '#e1f4fc' : '#28637e',
              },
              standardSuccess: {
                backgroundColor: dark ? '#2b605f' : '#e8f6f1',
                color: dark ? '#d9faf0' : '#286e61',
              },
              standardError: {
                backgroundColor: dark ? '#6a4f55' : '#fff1eb',
                color: dark ? '#ffe3d8' : '#a6442d',
              },
              standardWarning: {
                backgroundColor: dark ? '#66583e' : '#fff4e5',
                color: dark ? '#fff0cb' : '#8e611b',
              },
            },
          },
          MuiSnackbarContent: {
            styleOverrides: { root: { backgroundColor: '#287494', color: '#ffffff' } },
          },
          MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
          MuiOutlinedInput: {
            styleOverrides: {
              root: { fontSize: '1rem' },
              input: { padding: '14px' },
              notchedOutline: { borderColor: dark ? '#6091a6' : '#b9d2de' },
            },
          },
          MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
          MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: '#287494', fontSize: 13 } } },
          MuiTableCell: { styleOverrides: { root: { fontSize: '0.9375rem' } } },
        },
      }),
    [dark],
  );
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
