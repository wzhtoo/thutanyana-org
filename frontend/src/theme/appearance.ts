import product from '../../../shared/config/product.json' with { type: 'json' };

export const themeModes = ['light', 'warm', 'dark'] as const;
export type ThemeMode = (typeof themeModes)[number];
export const defaultThemeMode: ThemeMode = 'warm';

export function normalizeThemeMode(value: unknown): ThemeMode {
  return themeModes.includes(value as ThemeMode) ? (value as ThemeMode) : defaultThemeMode;
}

export function appearanceFor(mode: ThemeMode) {
  const overrides = mode === 'light' ? undefined : product.themes[mode];
  return {
    colors: { ...product.colors, ...overrides?.colors },
    gradients: { ...product.gradients, ...overrides?.gradients },
    identity: { ...product.brandIdentity },
  };
}
