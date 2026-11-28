import { createTheme } from '@mui/material/styles';
import type { Shadows } from '@mui/material/styles/shadows';
import type { Locale } from '../types';
import product from '../../../shared/config/product.json';
import { fontFamilies, readingSizes, typographyMetrics, myanmarTypeVariables } from './typography';

import { appearanceFor, defaultThemeMode } from './appearance';
import type { ThemeMode } from './appearance';

export const brandOrange = product.colors.accent;
export function createSiteTheme(locale: Locale, mode: ThemeMode = defaultThemeMode) {
  const { colors, gradients, identity } = appearanceFor(mode);
  const metrics = typographyMetrics(locale);
  return createTheme({
    shadows: ['none', ...Array(24).fill('0 12px 40px rgba(25,114,153,.12)')] as Shadows,
    palette: {
      mode: mode === 'dark' ? 'dark' : 'light',
      primary: {
        main: colors.action,
        light: colors['soft-blue'],
        dark: colors['action-hover'],
        contrastText: colors['on-action'],
      },
      secondary: { main: colors['blue'], contrastText: '#ffffff' },
      background: { default: colors['page'], paper: colors['card'] },
      text: { primary: colors['ink'], secondary: colors['muted'] },
      divider: colors['line'],
      common: { black: colors['ink'], white: '#ffffff' },
      action: {
        active: colors['muted'],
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
      body1: {
        fontSize: readingSizes.body,
        fontWeight: metrics.bodyWeight,
        lineHeight: metrics.bodyLeading,
      },
      body2: {
        fontSize: readingSizes.body,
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
              Object.entries(colors).map(([key, value]) => [`--${key}`, value]),
            ),
            ...Object.fromEntries(
              Object.entries(gradients).map(([key, value]) => [`--${key}`, value]),
            ),
            ...Object.fromEntries(
              Object.entries(identity).map(([key, value]) => [`--brand-${key}`, value]),
            ),
            '--shadow': '0 18px 50px rgba(25,114,153,.1)',
            '--font-body': fontFamilies[locale],
            '--body-weight': metrics.bodyWeight,
            ...Object.fromEntries(
              Object.entries(readingSizes).map(([key, value]) => [`--text-${key}`, value]),
            ),
          },
          body: { overflowX: 'hidden' },
          '*': { boxSizing: 'border-box' },
          '::selection': { backgroundColor: colors.selection, color: colors['on-selection'] },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '12px 24px',
            fontSize: readingSizes.button,
            minHeight: 46,
            ...(locale === 'my' && { lineHeight: 1.9, fontWeight: metrics.buttonWeight }),
            transition: 'transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
            '&:hover': { transform: 'translateY(-2px)' },
            '&:active': { transform: 'translateY(0)' },
            '&.Mui-focusVisible': { outline: `3px solid ${colors.ink}`, outlineOffset: 3 },
          },
          contained: {
            boxShadow: '0 7px 18px rgba(7,91,124,.2)',
            '&:hover': {
              boxShadow: '0 10px 24px rgba(7,91,124,.24)',
            },
          },
          containedPrimary: {
            backgroundColor: colors.action,
            color: colors['on-action'],
            '&:hover': { backgroundColor: colors['action-hover'] },
          },
          containedSecondary: {
            backgroundColor: colors['blue'],
            color: '#ffffff',
            boxShadow: '0 8px 22px rgba(8,127,174,.2)',
            '&:hover': { backgroundColor: '#066d97', boxShadow: '0 11px 26px rgba(8,127,174,.26)' },
          },
          outlined: {
            backgroundColor: colors.card,
            borderColor: colors.action,
            color: colors.action,
            '&:hover': {
              borderColor: colors['action-hover'],
              backgroundColor: colors['soft-blue'],
            },
          },
          text: { color: colors.ink, fontWeight: 750 },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: colors.overlay } } },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 12, lineHeight: 1.8 },
          standardInfo: {
            backgroundColor: colors['info-surface'],
            color: colors['info-ink'],
          },
          standardSuccess: {
            backgroundColor: colors['success-surface'],
            color: colors['success-ink'],
          },
          standardError: {
            backgroundColor: colors['error-surface'],
            color: colors['error-ink'],
          },
          standardWarning: {
            backgroundColor: colors['warning-surface'],
            color: colors['warning-ink'],
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: { backgroundColor: colors.action, color: colors['on-action'], borderRadius: 12 },
        },
      },
      MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: colors.muted,
            fontWeight: 600,
            ...(locale === 'my' ? { lineHeight: 1.8, letterSpacing: 0 } : {}),
          },
          outlined: {
            '&.MuiInputLabel-shrink': { transform: 'translate(14px, -10px) scale(0.875)' },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: { fontSize: readingSizes.caption, fontWeight: 500, lineHeight: 1.8 },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            fontSize: readingSizes.body,
            fontWeight: 500,
            borderRadius: 12,
            backgroundColor: colors.card,
          },
          input: {
            padding: '15px',
            '&::placeholder': { color: colors.muted, opacity: 1 },
            '&:-webkit-autofill': {
              WebkitBoxShadow: `0 0 0 100px ${colors.card} inset`,
              WebkitTextFillColor: colors.ink,
            },
          },
          notchedOutline: {
            borderColor: colors['input-border'],
            '& legend': { fontSize: '0.875em', fontWeight: 600 },
          },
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
          root: {
            fontSize: readingSizes.caption,
            fontWeight: locale === 'my' ? 600 : 650,
            borderRadius: 7,
          },
          colorPrimary: {
            backgroundColor: colors['soft'],
            color: colors['accent-ink'],
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontSize: readingSizes.label,
            fontWeight: locale === 'my' ? 600 : 650,
            '&.Mui-selected': { color: colors.action },
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: colors.action,
            color: colors['on-action'],
            fontSize: readingSizes.caption,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: { root: { fontSize: readingSizes.body }, head: { fontWeight: 700 } },
      },
    },
  });
}
