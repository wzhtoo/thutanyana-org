import test from 'node:test';
import assert from 'node:assert/strict';
import content from '../../shared/content/wordpress.json' with { type: 'json' };
import { postInput, contactInput } from '../../shared/contracts/content.js';
import {
  navigation,
  navigationItems,
  type NavigationItem,
} from '../../frontend/src/config/navigation.js';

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
    item.section ? [`/#${item.section}`] : item.path ? [item.path] : [],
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
