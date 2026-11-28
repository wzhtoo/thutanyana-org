import product from '../../../shared/config/product.json' with { type: 'json' };

export type ThemeMode = 'light' | 'dark';

export function normalizeThemeMode(value: unknown): ThemeMode {
  return value === 'dark' ? 'dark' : 'light';
}

export function appearanceFor(mode: ThemeMode) {
  return {
    colors: { ...product.colors, ...(mode === 'dark' ? product.darkTheme.colors : {}) },
    gradients: { ...product.gradients, ...(mode === 'dark' ? product.darkTheme.gradients : {}) },
  };
}
