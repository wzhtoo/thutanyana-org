import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough, Writable } from 'node:stream';
import { stripVTControlCharacters } from 'node:util';
import { createPrompts, productionEnvironment, readProductionInputs } from './production-admin.mjs';

const neon =
  'postgresql://test:synthetic@ep-test.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';

test('production setup requires an explicit TLS Neon database and leaves local environment intact', () => {
  const local = { DATABASE_URL: 'postgresql://localhost/local', ADMIN_PASSWORD: 'local-only' };
  const env = productionEnvironment(neon, ' admin@example.test ', '', 'synthetic-password', local);
  assert.equal(env.DATABASE_URL, neon);
  assert.equal(env.DIRECT_URL, neon);
  assert.equal(env.ADMIN_EMAIL, 'admin@example.test');
  assert.equal(env.ADMIN_NAME, 'Administrator');
  assert.equal(env.NODE_ENV, 'production');
  assert.equal(local.DATABASE_URL, 'postgresql://localhost/local');
  assert.equal(local.ADMIN_PASSWORD, 'local-only');
  for (const url of [
    'postgresql://u:p@localhost/local?sslmode=require',
    'postgresql://u:p@ep-test.neon.tech.evil.test/db?sslmode=require',
    neon.replace('require', 'disable'),
    neon.replace('?sslmode=require', ''),
  ])
    assert.throws(() => productionEnvironment(url, 'a', '', 'b', local));
});

test('secret terminal input including edits is never echoed and visible prompts remain usable', async () => {
  const input = new PassThrough();
  let visible = '';
  const output = new Writable({
    write(chunk, _, done) {
      visible += chunk.toString();
      done();
    },
  });
  const prompts = createPrompts(input, output);
  try {
    const secret = prompts.ask('Secret: ', true);
    input.write('private-value\x7fX\r');
    assert.equal(await secret, 'private-valuX');
    assert(!visible.includes('private'));
    assert(visible.includes('Secret: '));
    const email = prompts.ask('Email: ');
    input.write('admin@example.test\r');
    assert.equal(await email, 'admin@example.test');
    assert(visible.includes('admin@example.test'));
    // Linux readline inserts cursor-control sequences between prompt and echo.
    assert(stripVTControlCharacters(visible).includes('Email: admin@example.test'));
  } finally {
    prompts.close();
  }
});

test('blank email cannot advance; invalid URL/password are retried before any connection', async () => {
  // Import the same production CLI schema through tsx, not a copy of its rules.
  const { tsImport } = await import('tsx/esm/api');
  const { adminSetupSchema } = await tsImport('../backend/scripts/admin-input.ts', import.meta.url);
  const answers = [
    '',
    'wrong',
    'admin@example.test',
    '',
    'bad-url',
    neon,
    'short',
    'synthetic-password',
    'wrong',
    'synthetic-password',
  ];
  const labels = [];
  const messages = [];
  const prompts = {
    async ask(label) {
      labels.push(label);
      return answers.shift();
    },
  };
  const env = await readProductionInputs(prompts, adminSetupSchema, (message) =>
    messages.push(message),
  );
  assert.equal(env.ADMIN_EMAIL, 'admin@example.test');
  assert.equal(env.ADMIN_PASSWORD, 'synthetic-password');
  assert.equal(labels.filter((x) => x.includes('[1/5]')).length, 3);
  assert(messages.includes('Production Neon URL received.'));
  assert(messages.every((x) => !x.includes('synthetic')));
  assert.equal(answers.length, 0);
});

test('cancelling a secret prompt rejects without needing database access', async () => {
  const input = new PassThrough();
  const output = new Writable({
    write(_, __, done) {
      done();
    },
  });
  const prompts = createPrompts(input, output);
  const question = prompts.ask('Secret: ', true);
  prompts.close();
  await assert.rejects(question, { name: 'AbortError' });
});
