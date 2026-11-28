import { createTheme } from '@mui/material/styles';
import type { Shadows } from '@mui/material/styles/shadows';
import type { Locale } from '../types';

export const brandOrange = '#f27534';
export const fontFamilies = {
  en: '"Manrope Variable", "Noto Sans Myanmar", "Noto Sans SC Variable", Arial, sans-serif',
  my: '"Noto Sans Myanmar", "Manrope Variable", "Myanmar Text", sans-serif',
  zh: '"Noto Sans SC Variable", "Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif',
};
export function createSiteTheme(dark: boolean, locale: Locale) {
  return createTheme({
    shadows: ['none', ...Array(24).fill('0 12px 40px rgba(25,114,153,.12)')] as Shadows,
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: { main: brandOrange, light: '#ffb58c', dark: '#b54413', contrastText: '#153347' },
      secondary: { main: '#087fae', contrastText: '#ffffff' },
      background: { default: dark ? '#254f65' : '#fff7ef', paper: dark ? '#25566e' : '#fffdf9' },
      text: { primary: dark ? '#edf9ff' : '#1d4358', secondary: dark ? '#bfdbe5' : '#466576' },
      divider: dark ? '#4b7b91' : '#d5e8ee',
      common: { black: '#1d4358', white: '#ffffff' },
      action: {
        active: dark ? '#c2e5ee' : '#466576',
        hover: 'rgba(8,127,174,.08)',
        selected: 'rgba(8,127,174,.15)',
        disabled: dark ? '#b99e96' : '#aa9284',
        disabledBackground: 'rgba(192,132,99,.12)',
        focus: 'rgba(0,191,214,.18)',
      },
    },
    typography: {
      fontFamily: fontFamilies[locale],
      fontSize: 14,
      h1: {
        fontWeight: 700,
        lineHeight: locale === 'my' ? 1.55 : 1.16,
        letterSpacing: locale === 'en' ? '-.045em' : '0',
      },
      h2: {
        fontWeight: 700,
        lineHeight: locale === 'my' ? 1.6 : 1.25,
        letterSpacing: locale === 'en' ? '-.035em' : '0',
      },
      h3: { fontWeight: 650, lineHeight: 1.5 },
      button: { fontWeight: 750, textTransform: 'none', letterSpacing: 0 },
      body1: { fontWeight: 400, lineHeight: 1.85 },
      body2: { lineHeight: 1.75 },
    },
    shape: { borderRadius: 16 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { overflowX: 'hidden' },
          '*': { boxSizing: 'border-box' },
          '::selection': { backgroundColor: '#b9edf4', color: '#17475b' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '12px 24px',
            fontSize: '.9375rem',
            minHeight: 46,
            transition: 'transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
            '&:hover': { transform: 'translateY(-2px)' },
            '&:active': { transform: 'translateY(0)' },
          },
          contained: {
            boxShadow: '0 7px 18px rgba(242,117,52,.16)',
            '&:hover': {
              backgroundColor: '#ff985f',
              boxShadow: '0 10px 24px rgba(242,117,52,.24)',
            },
          },
          containedSecondary: {
            backgroundColor: '#087fae',
            color: '#ffffff',
            boxShadow: '0 8px 22px rgba(8,127,174,.2)',
            '&:hover': { backgroundColor: '#066d97', boxShadow: '0 11px 26px rgba(8,127,174,.26)' },
          },
          outlined: {
            borderColor: dark ? '#68b8cf' : '#b1d8e4',
            color: dark ? '#80dceb' : '#08779f',
            '&:hover': { borderColor: brandOrange, backgroundColor: 'rgba(242,117,52,.07)' },
          },
          text: { color: dark ? '#80dceb' : '#08779f' },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: 'rgba(34,82,106,.5)' } } },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 12, lineHeight: 1.8 },
          standardInfo: {
            backgroundColor: dark ? '#2b627a' : '#edf8fb',
            color: dark ? '#ddf5fc' : '#286780',
          },
          standardSuccess: {
            backgroundColor: dark ? '#4b6353' : '#edf5e9',
            color: dark ? '#e2f6d9' : '#45633d',
          },
          standardError: {
            backgroundColor: dark ? '#74504f' : '#fff0eb',
            color: dark ? '#ffe2da' : '#a6442d',
          },
          standardWarning: {
            backgroundColor: dark ? '#706044' : '#fff4e5',
            color: dark ? '#fff0cb' : '#8e611b',
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: { backgroundColor: '#187da0', color: '#ffffff', borderRadius: 12 },
        },
      },
      MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { fontSize: '1rem', borderRadius: 12 },
          input: { padding: '15px' },
          notchedOutline: { borderColor: dark ? '#6491a5' : '#bdd8e3' },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 44,
            '&:hover': { backgroundColor: 'rgba(242,117,52,.1)' },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 650, borderRadius: 7 },
          colorPrimary: {
            backgroundColor: dark ? '#77503e' : '#ffeadb',
            color: dark ? '#ffbf94' : '#a44921',
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { fontWeight: 650, '&.Mui-selected': { color: dark ? '#80dceb' : '#08779f' } },
        },
      },
      MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: '#187da0', fontSize: 13 } } },
      MuiTableCell: { styleOverrides: { root: { fontSize: '.9375rem' } } },
    },
  });
}
