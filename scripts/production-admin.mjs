import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Only an explicitly supplied TLS Neon URL may override the local CLI environment.
export function productionEnvironment(connection, email, name, password, base = process.env) {
  const url = new URL(connection.trim());
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !url.hostname.endsWith('.neon.tech') ||
    !url.username ||
    !url.password ||
    url.pathname.length < 2 ||
    !['require', 'verify-ca', 'verify-full'].includes(url.searchParams.get('sslmode'))
  )
    throw new Error('Use the complete TLS Neon connection string from your production project.');
  return {
    ...base,
    NODE_ENV: 'production',
    DATABASE_URL: url.href,
    DIRECT_URL: url.href,
    ADMIN_EMAIL: email.trim(),
    ADMIN_NAME: name.trim() || 'Administrator',
    ADMIN_PASSWORD: password,
  };
}

// All readline output passes through this stream, including redraws and paste echo.
export function createPrompts(input = process.stdin, output = process.stdout) {
  let hidden = false;
  const muted = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) output.write(chunk, encoding);
      done();
    },
  });
  const rl = createInterface({ input, output: muted, terminal: true, historySize: 0 });
  rl.on('SIGINT', () => {
    rl.close();
  });
  const closed = new AbortController();
  rl.on('close', () => closed.abort());
  return {
    async ask(label, secret = false) {
      if (closed.signal.aborted) throw new Error('Input closed.');
      // Let readline own its prompt so editing/redraws cannot erase the label.
      hidden = false;
      const answer = rl.question(label, { signal: closed.signal });
      hidden = secret;
      try {
        return await answer;
      } finally {
        hidden = false;
        if (secret) output.write('\n');
      }
    },
    close() {
      rl.close();
    },
  };
}

export async function readProductionInputs(prompts, schema, write = console.log) {
  async function field(key, label, secret, message, fallback = '') {
    while (true) {
      const raw = await prompts.ask(label, secret);
      const value = secret ? raw : raw.trim() || fallback;
      const parsed = schema.shape[key].safeParse(value);
      if (parsed.success) return parsed.data;
      write(message);
    }
  }
  const email = await field(
    'ADMIN_EMAIL',
    '[1/5] Admin email: ',
    false,
    'Enter a complete email address.',
  );
  const name = await field(
    'ADMIN_NAME',
    '[2/5] Display name [Administrator]: ',
    false,
    'Enter a name.',
    'Administrator',
  );
  let connection;
  while (true) {
    connection = await prompts.ask(
      '[3/5] Neon production DIRECT_URL (hidden; paste then Enter): ',
      true,
    );
    try {
      productionEnvironment(connection, email, name, '');
      break;
    } catch {
      write('Enter the complete production Neon URL including sslmode=require.');
    }
  }
  write('Production Neon URL received.');
  const password = await field(
    'ADMIN_PASSWORD',
    '[4/5] Choose admin password (15+ characters, at most 72 UTF-8 bytes; hidden): ',
    true,
    'Password must contain 15+ characters and fit within 72 UTF-8 bytes.',
  );
  while ((await prompts.ask('[5/5] Repeat password (hidden): ', true)) !== password) {
    write('Passwords did not match. Repeat the password chosen in step 4.');
  }
  return productionEnvironment(connection, email, name, password);
}

async function runCli(relative, env) {
  const backend = fileURLToPath(new URL('../backend/', import.meta.url));
  return await new Promise((done, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', relative], {
      cwd: backend,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let errors = '';
    // Consume output without forwarding database errors/connection details.
    child.stdout.on('data', () => {});
    child.stderr.on('data', (chunk) => {
      errors += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) =>
      done({ code, exists: errors.includes('This admin already exists.') }),
    );
  });
}

export async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Open an interactive VS Code Terminal and run npm.cmd run production:admin.');
  }
  console.log('Create your production admin. Local .env files and local accounts stay unchanged.');
  console.log('Use the Neon connection string for the database connected to Render.');
  const prompts = createPrompts();
  let env;
  try {
    const { adminSetupSchema } = await import('../backend/scripts/admin-input.ts');
    env = await readProductionInputs(prompts, adminSetupSchema);
  } finally {
    prompts.close();
  }
  console.log('Creating production admin; connecting to Neon...');
  const result = await runCli('scripts/create-admin.ts', env);
  if (result.exists)
    throw new Error('This production admin already exists. Its password was not changed.');
  if (result.code !== 0)
    throw new Error(
      'Account creation failed. Check the Neon URL, email and password (15+ characters, at most 72 UTF-8 bytes).',
    );
  console.log('Administrator created. Sign in using the email and password you just entered.');
  const seed = await runCli('prisma/seed.ts', env);
  if (seed.code !== 0)
    throw new Error('Admin exists, but original content import failed. You can still sign in.');
  console.log('Original WordPress content imported; existing edits preserved.');
  console.log('Open /admin on your Vercel production website.');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    // Only wrapper-authored messages are safe to show; never print a URL parser/driver error.
    const safe =
      /^(Use the complete|Open an interactive|Passwords did not|This production admin|Account creation failed|Admin exists,)/;
    console.error(
      safe.test(error.message) ? error.message : 'Setup stopped. Check your inputs and try again.',
    );
    process.exitCode = 1;
  });
}
