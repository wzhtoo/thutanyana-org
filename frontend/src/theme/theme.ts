import { createTheme } from '@mui/material/styles';
import type { Shadows } from '@mui/material/styles/shadows';
import type { Locale } from '../types';
import product from '../../../shared/config/product.json';
import { fontFamilies, typographyMetrics, myanmarTypeVariables } from './typography';

export const brandOrange = product.colors.accent;
export function createSiteTheme(locale: Locale) {
  const metrics = typographyMetrics(locale);
  return createTheme({
    shadows: ['none', ...Array(24).fill('0 12px 40px rgba(25,114,153,.12)')] as Shadows,
    palette: {
      mode: 'light',
      primary: {
        main: brandOrange,
        light: '#ffb58c',
        dark: '#b54413',
        contrastText: product.colors.ink,
      },
      secondary: { main: product.colors['blue'], contrastText: '#ffffff' },
      background: { default: product.colors['page'], paper: product.colors['card'] },
      text: { primary: product.colors['ink'], secondary: product.colors['muted'] },
      divider: product.colors['line'],
      common: { black: product.colors['ink'], white: '#ffffff' },
      action: {
        active: product.colors['muted'],
        hover: 'rgba(8,127,174,.08)',
        selected: 'rgba(8,127,174,.15)',
        disabled: '#aa9284',
        disabledBackground: 'rgba(192,132,99,.12)',
        focus: 'rgba(0,191,214,.18)',
      },
    },
    typography: {
      fontFamily: fontFamilies[locale],
      fontSize: 14,
      h1: {
        fontWeight: metrics.headingWeight,
        lineHeight: metrics.h1Leading,
        letterSpacing: metrics.tracking,
      },
      h2: {
        fontWeight: metrics.headingWeight,
        lineHeight: metrics.h2Leading,
        letterSpacing: locale === 'en' ? '-.035em' : '0',
      },
      h3: {
        fontWeight: locale === 'my' ? metrics.headingWeight : 650,
        lineHeight: metrics.h3Leading,
      },
      button: { fontWeight: metrics.buttonWeight, textTransform: 'none', letterSpacing: 0 },
      body1: { fontWeight: metrics.bodyWeight, lineHeight: metrics.bodyLeading },
      body2: {
        fontWeight: metrics.bodyWeight,
        lineHeight: locale === 'my' ? metrics.bodyLeading : 1.75,
      },
    },
    shape: { borderRadius: 16 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            ...myanmarTypeVariables,
            ...Object.fromEntries(
              Object.entries(product.colors).map(([key, value]) => [`--${key}`, value]),
            ),
            ...Object.fromEntries(
              Object.entries(product.gradients).map(([key, value]) => [`--${key}`, value]),
            ),
            '--shadow': '0 18px 50px rgba(25,114,153,.1)',
            '--font-body': fontFamilies[locale],
            '--body-weight': metrics.bodyWeight,
          },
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
            ...(locale === 'my' && { lineHeight: 1.9, fontWeight: metrics.buttonWeight }),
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
            backgroundColor: product.colors['blue'],
            color: '#ffffff',
            boxShadow: '0 8px 22px rgba(8,127,174,.2)',
            '&:hover': { backgroundColor: '#066d97', boxShadow: '0 11px 26px rgba(8,127,174,.26)' },
          },
          outlined: {
            borderColor: '#b1d8e4',
            color: '#08779f',
            '&:hover': { borderColor: brandOrange, backgroundColor: 'rgba(242,117,52,.07)' },
          },
          text: { color: '#08779f' },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: 'rgba(34,82,106,.5)' } } },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 12, lineHeight: 1.8 },
          standardInfo: {
            backgroundColor: '#edf8fb',
            color: '#286780',
          },
          standardSuccess: {
            backgroundColor: '#edf5e9',
            color: '#45633d',
          },
          standardError: {
            backgroundColor: '#fff0eb',
            color: '#a6442d',
          },
          standardWarning: {
            backgroundColor: '#fff4e5',
            color: '#8e611b',
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: { backgroundColor: '#187da0', color: '#ffffff', borderRadius: 12 },
        },
      },
      MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
      MuiInputLabel: {
        styleOverrides: { root: locale === 'my' ? { lineHeight: 1.8, letterSpacing: 0 } : {} },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { fontSize: '1rem', borderRadius: 12 },
          input: { padding: '15px' },
          notchedOutline: { borderColor: '#bdd8e3' },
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
          root: { fontWeight: locale === 'my' ? 600 : 650, borderRadius: 7 },
          colorPrimary: {
            backgroundColor: '#ffeadb',
            color: '#a44921',
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { fontWeight: locale === 'my' ? 600 : 650, '&.Mui-selected': { color: '#08779f' } },
        },
      },
      MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: '#187da0', fontSize: 13 } } },
      MuiTableCell: { styleOverrides: { root: { fontSize: '.9375rem' } } },
    },
  });
}
