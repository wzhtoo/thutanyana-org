import test from 'node:test';
import assert from 'node:assert/strict';
import { appearanceFor, normalizeThemeMode, themeModes } from '../frontend/src/theme/appearance.ts';

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((part) => parseInt(part, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a, b) {
  return (
    (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
  );
}

test('saved mode accepts only the supported appearances and safely retires invalid legacy values', () => {
  for (const mode of themeModes) assert.equal(normalizeThemeMode(mode), mode);
  for (const value of ['ocean', 'plum', '', null, undefined, {}]) {
    assert.equal(normalizeThemeMode(value), 'warm');
  }
});

test('all appearances keep readable core text/actions and visible orange scrollbar thumbs', () => {
  for (const mode of themeModes) {
    const { colors, gradients } = appearanceFor(mode);
    for (const [fg, bg] of [
      ['ink', 'card'],
      ['muted', 'card'],
      ['accent-ink', 'card'],
      ['ink', 'page'],
      ['on-action', 'action'],
      ['on-action', 'action-hover'],
    ])
      assert(contrast(colors[fg], colors[bg]) >= 4.5, `${mode}: ${fg}/${bg}`);
    assert(
      contrast(colors['scrollbar-thumb'], colors['scrollbar-track']) >= 3,
      `${mode}: scrollbar`,
    );
    for (const stop of gradients['canvas-gradient'].match(/#[0-9a-f]{6}/gi)) {
      assert(contrast(colors.ink, stop) >= 4.5, `${mode}: canvas text`);
      if (mode === 'dark') assert(luminance(stop) < 0.02, 'dark canvas must be black/charcoal');
    }
    for (const stop of gradients['feature-gradient'].match(/#[0-9a-f]{6}/gi)) {
      assert(contrast(colors['on-feature'], stop) >= 4.5, `${mode}: feature text`);
    }
  }
});

test('switching profiles cannot mutate shared light tokens or omit a dark surface', () => {
  const light = appearanceFor('light');
  const dark = appearanceFor('dark');
  assert.deepEqual(Object.keys(dark.colors).sort(), Object.keys(light.colors).sort());
  assert.deepEqual(Object.keys(dark.gradients).sort(), Object.keys(light.gradients).sort());
  for (const key of ['page', 'card', 'surface', 'soft', 'soft-blue']) {
    assert.notEqual(dark.colors[key], light.colors[key]);
    const channels = dark.colors[key]
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16));
    assert(Math.max(...channels) - Math.min(...channels) <= 12, 'dark surfaces must stay neutral');
  }
  dark.colors.card = '#ffffff';
  assert.notEqual(appearanceFor('dark').colors.card, '#ffffff');
  assert.deepEqual(appearanceFor('light'), light);
});

test('logo identity never changes with appearance and Warm is a distinct profile', () => {
  const identity = appearanceFor('light').identity;
  for (const mode of themeModes) {
    const profile = appearanceFor(mode);
    assert.deepEqual(profile.identity, identity);
    assert(contrast(identity.wordmark, identity.surface) >= 4.5);
    assert(contrast(identity.tagline, identity.surface) >= 4.5);
    assert(!('wordmark' in profile.colors), 'logo colours must be outside appearance colours');
  }
  assert.notDeepEqual(appearanceFor('warm').gradients, appearanceFor('light').gradients);
  assert.notDeepEqual(appearanceFor('warm').colors, appearanceFor('dark').colors);
});
