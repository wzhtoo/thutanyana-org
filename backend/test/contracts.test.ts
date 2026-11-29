import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import content from '../../shared/content/wordpress.json' with { type: 'json' };
import { postInput, contactInput } from '../../shared/contracts/content.js';
import { passwordInput, resetPasswordInput, loginInput } from '../../shared/contracts/auth.js';
import {
  navigation,
  navigationItems,
  type NavigationItem,
} from '../../frontend/src/config/navigation.js';
import {
  canonicalSectionPath,
  sectionForPath,
  sectionPaths,
  sectionAliases,
  scrollToSection,
} from '../../frontend/src/lib/sections.js';

test('auth contracts normalize email, preserve passwords and enforce matching, byte-safe new passwords', () => {
  const password = '  a unique passphrase  ';
  assert.deepEqual(loginInput.parse({ email: ' EDITOR@EXAMPLE.TEST ', password }), {
    email: 'editor@example.test',
    password,
  });
  assert.equal(passwordInput.parse(password), password);
  for (const invalid of ['short', 'x'.repeat(14), 'x'.repeat(73), '密'.repeat(25), '😀'.repeat(8)])
    assert.equal(passwordInput.safeParse(invalid).success, false);
  assert.equal(passwordInput.safeParse('密'.repeat(24)).success, true);
  const valid = { token: 'a'.repeat(64), password, confirmPassword: password };
  assert.equal(resetPasswordInput.safeParse(valid).success, true);
  assert.equal(
    resetPasswordInput.safeParse({ ...valid, confirmPassword: 'different' }).success,
    false,
  );
  assert.equal(resetPasswordInput.safeParse({ ...valid, token: 'invalid' }).success, false);
});

test('the shared contact contract trims input and rejects invalid or oversized messages', () => {
  const contact = {
    name: '  Research team  ',
    email: 'team@example.org',
    subject: 'Training enquiry',
    body: 'Please send the course details.',
  };
  assert.equal(contactInput.parse(contact).name, 'Research team');
  assert.equal(contactInput.parse(contact).website, '');
  for (const invalid of [
    { email: 'no-email' },
    { name: 'a' },
    { body: 'short' },
    { subject: 'x'.repeat(201) },
    { body: 'x'.repeat(10001) },
  ]) {
    assert.equal(contactInput.safeParse({ ...contact, ...invalid }).success, false);
  }
});

test('one post contract permits drafts and enforces publish, locale and media rules', () => {
  const draft = { title: 'A research update', slug: 'research-update' };
  assert.equal(postInput.parse(draft).status, 'DRAFT');
  assert.equal(postInput.safeParse({ ...draft, status: 'PUBLISHED' }).success, false);
  assert.equal(
    postInput.safeParse({ ...draft, status: 'PUBLISHED', content: 'Research findings.' }).success,
    true,
  );
  for (const invalid of [
    { coverImage: 'javascript:alert(1)' },
    { locale: 'unknown' },
    { slug: '../admin' },
    { tags: Array(13).fill('research') },
  ]) {
    assert.equal(postInput.safeParse({ ...draft, ...invalid }).success, false);
  }
});

test('all legacy submenu destinations exist and the shared navigation has no duplicate entries', () => {
  const flatten = (items: readonly NavigationItem[]): NavigationItem[] =>
    items.flatMap((item) => [item, ...flatten(item.children || [])]);
  const items = flatten(navigation);
  assert.equal(new Set(items.map((item) => item.id)).size, items.length);
  const destinations = items.flatMap((item) =>
    item.section ? [sectionPaths[item.section]] : item.path ? [item.path] : [],
  );
  assert.equal(new Set(destinations).size, destinations.length);
  const originalPages = new Set(content.pages.map((page) => `/${page.slug}`));
  for (const item of items) {
    // News is the existing React route to the embedded resource feed, not an imported WP page.
    if (item.path && item.path !== '/news')
      assert.ok(originalPages.has(item.path), `Source page is missing: ${item.path}`);
  }
  assert.deepEqual(
    navigation.find((item) => item.id === 'home')?.children?.map((item) => item.id),
    ['about', 'credentials', 'contact'],
  );
  assert.deepEqual(
    navigation.find((item) => item.id === 'activity')?.children?.map((item) => item.path),
    ['/training', '/services-2', '/consultancy'],
  );
  assert.deepEqual(
    navigation.find((item) => item.id === 'services')?.children?.map((item) => item.path),
    ['/research-training', '/research-service'],
  );
  assert.deepEqual(
    navigation.find((item) => item.id === 'resources')?.children?.map((item) => item.id),
    ['publications', 'knowledge'],
  );
  assert.equal(navigationItems(['about'])[0]?.section, 'about');
  assert.throws(() => navigationItems(['missing']), /Unknown navigation/);
});

test('single-page sections expose clean, reloadable URLs and migrate existing hash bookmarks', () => {
  assert.deepEqual(sectionPaths, {
    home: '/',
    about: '/about-us',
    services: '/services',
    resources: '/resources',
    contact: '/contact-us',
  });
  for (const [id, path] of Object.entries(sectionPaths)) {
    assert.equal(path.includes('#'), false);
    assert.equal(sectionForPath(path), id);
    assert.equal(canonicalSectionPath('/', `#${id}`), path);
    assert.equal(canonicalSectionPath(path), path);
  }
  assert.equal(canonicalSectionPath('/services/', '#contact'), '/contact-us');
  assert.equal(canonicalSectionPath('/services/', '#unknown'), '/services');
  assert.equal(canonicalSectionPath('/services/'), '/services');
  for (const path of [
    '/admin',
    '/resources/library',
    '/resources/research-update',
    '/credentials',
  ]) {
    assert.equal(sectionForPath(path), undefined);
    assert.equal(canonicalSectionPath(path, '#services'), undefined);
  }
  for (const destination of Object.values(sectionAliases)) {
    assert.ok(Object.values(sectionPaths).includes(destination));
    assert.equal(destination.includes('#'), false);
  }
});

test('deployment preserves clean section URLs, legacy aliases and article rewrites', () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const redirects = config.redirects as { source: string; destination: string }[];
  assert.ok(redirects.every((redirect) => !redirect.destination.includes('#')));
  for (const path of Object.values(sectionPaths)) {
    assert.ok(
      !redirects.some((redirect) => redirect.source === path),
      `Canonical route redirects: ${path}`,
    );
  }
  for (const [source, destination] of Object.entries(sectionAliases)) {
    assert.ok(
      redirects.some(
        (redirect) => redirect.source === source && redirect.destination === destination,
      ),
    );
  }
  assert.ok(
    config.rewrites.some(
      (rewrite: { source: string; destination: string }) =>
        rewrite.source === '/resources/:slug' && rewrite.destination === '/api/article?slug=:slug',
    ),
  );
});

test('section scrolling keeps sticky-header offsets, repeat Home, reduced motion and old-browser fallback', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const scrolls: unknown[][] = [];
  let reduced = false;
  let legacyBrowser = false;
  globalThis.window = {
    pageYOffset: 200,
    matchMedia: () => ({ matches: reduced }),
    scrollTo: (...args: unknown[]) => {
      if (legacyBrowser && typeof args[0] === 'object')
        throw new TypeError('Unsupported scroll options');
      scrolls.push(args);
    },
  } as unknown as Window & typeof globalThis;
  globalThis.document = {
    getElementById: () => ({ getBoundingClientRect: () => ({ top: 500 }) }),
    querySelector: () => ({ getBoundingClientRect: () => ({ height: 110 }) }),
  } as unknown as Document;
  try {
    scrollToSection('services');
    assert.deepEqual(scrolls.pop(), [{ top: 572, behavior: 'smooth' }]);
    reduced = true;
    scrollToSection('contact');
    assert.deepEqual(scrolls.pop(), [{ top: 572, behavior: 'auto' }]);
    scrollToSection('home');
    assert.deepEqual(scrolls.pop(), [{ top: 0, behavior: 'auto' }]);
    legacyBrowser = true;
    scrollToSection('services');
    assert.deepEqual(scrolls.pop(), [0, 572]);
  } finally {
    if (originalWindow) globalThis.window = originalWindow;
    else Reflect.deleteProperty(globalThis, 'window');
    if (originalDocument) globalThis.document = originalDocument;
    else Reflect.deleteProperty(globalThis, 'document');
  }
});
