import type { Locale } from '../types';

export const fontFamilies = {
  en: '"Manrope Variable", "Noto Sans Myanmar", "Noto Sans SC Variable", Arial, sans-serif',
  my: '"Noto Sans Myanmar", "Manrope Variable", "Myanmar Text", sans-serif',
  zh: '"Noto Sans SC Variable", "Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif',
};

// Shared reading sizes are never reduced at mobile breakpoints.
export const readingSizes = {
  body: '1rem',
  label: '0.9375rem',
  caption: '0.875rem',
  button: '1rem',
};

// MUI and script-aware CSS use the same metrics. Myanmar needs its own scale,
// complete grapheme shaping, and space for vowel/tone marks above and below the line.
export function typographyMetrics(locale: Locale) {
  const myanmar = locale === 'my';
  return {
    headingWeight: myanmar ? 600 : 700,
    bodyWeight: 500,
    h1Leading: myanmar ? 1.65 : locale === 'zh' ? 1.5 : 1.16,
    h2Leading: myanmar ? 1.7 : locale === 'zh' ? 1.5 : 1.25,
    h3Leading: myanmar ? 1.75 : 1.5,
    bodyLeading: myanmar ? 2 : 1.85,
    buttonWeight: myanmar ? 600 : 750,
    tracking: locale === 'en' ? '-.045em' : '0',
  };
}

// Also used for Myanmar articles while the interface is English or Chinese.
const myanmarMetrics = typographyMetrics('my');
export const myanmarTypeVariables = {
  '--my-font': fontFamilies.my,
  '--my-heading-weight': String(myanmarMetrics.headingWeight),
  '--my-body-weight': String(myanmarMetrics.bodyWeight),
  '--my-h1-leading': String(myanmarMetrics.h1Leading),
  '--my-h2-leading': String(myanmarMetrics.h2Leading),
  '--my-h3-leading': String(myanmarMetrics.h3Leading),
  '--my-body-leading': String(myanmarMetrics.bodyLeading),
  '--my-hero-size': '2.85rem',
  '--my-hero-tablet-size': '2.5rem',
  '--my-hero-mobile-size': '2rem',
  '--my-hero-narrow-size': '1.85rem',
  '--my-page-size': '2.35rem',
  '--my-page-mobile-size': '1.9rem',
  '--my-section-size': '2rem',
  '--my-section-mobile-size': '1.6rem',
  '--my-card-size': '1.25rem',
  '--my-card-mobile-size': '1.125rem',
  '--my-admin-title-size': '2rem',
  '--my-admin-mobile-size': '1.75rem',
};
