import { readFile, writeFile, access } from 'node:fs/promises';
import { openSync, closeSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from 'node:net';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const state = join(root, '.local');
const runtimeFile = join(root, 'backend/.env');
const { parse } = createRequire(new URL('../backend/package.json', import.meta.url))('dotenv');
const run = promisify(execFile);

function portIsOpen(port) {
  return new Promise((resolve) => {
    const socket = connect({ host: '127.0.0.1', port });
    socket.setTimeout(1500);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}
async function waitReady(url) {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (response.ok && (await response.json()).status === 'ready') return;
    } catch {
      /* Services may still be starting. */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Service is not ready: ${url}. Check logs in .local.`);
}
async function startNode(entry, args, cwd, name, env) {
  const output = openSync(join(state, `${name}.log`), 'a');
  const errors = openSync(join(state, `${name}-error.log`), 'a');
  try {
    const child = spawn(process.execPath, [entry, ...args], {
      cwd,
      env,
      detached: true,
      windowsHide: true,
      stdio: ['ignore', output, errors],
    });
    await new Promise((resolve, reject) => {
      child.once('spawn', resolve);
      child.once('error', reject);
    });
    child.unref();
    await writeFile(join(state, `${name}.pid`), `${child.pid}\n`);
  } finally {
    closeSync(output);
    closeSync(errors);
  }
}
async function buildBackend() {
  const windows = process.platform === 'win32';
  const child = spawn(
    windows ? process.env.ComSpec || 'cmd.exe' : 'npm',
    windows
      ? ['/d', '/s', '/c', 'npm.cmd run build -w backend']
      : ['run', 'build', '-w', 'backend'],
    { cwd: root, stdio: 'inherit', windowsHide: true },
  );
  await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code) =>
      code === 0 ? resolve() : reject(new Error('Backend build failed.')),
    );
  });
}

try {
  let settings;
  try {
    settings = parse(await readFile(runtimeFile));
  } catch {
    throw new Error(
      'Create backend/.env with the local database settings first. See document/LOCAL_PREVIEW.md.',
    );
  }
  const database = new URL(settings.DATABASE_URL);
  if (
    !['postgres:', 'postgresql:'].includes(database.protocol) ||
    database.hostname !== '127.0.0.1' ||
    !database.port ||
    settings.NODE_ENV !== 'development'
  ) {
    throw new Error(
      'This launcher requires NODE_ENV=development and the existing loopback PostgreSQL database.',
    );
  }
  if (settings.PORT !== '4000')
    throw new Error('The development frontend proxy requires API port 4000.');
  const requestedPort = process.argv[2] || new URL(settings.FRONTEND_URL).port;
  if (!['5188', '5189'].includes(requestedPort)) throw new Error('Use frontend port 5188 or 5189.');
  const frontend = `http://127.0.0.1:${requestedPort}`;
  const cluster = join(state, 'postgres');
  const version = (await readFile(join(cluster, 'PG_VERSION'), 'utf8')).trim();
  if (!/^\d+$/.test(version)) throw new Error('Unexpected PostgreSQL cluster version.');
  const pgCtl =
    process.platform === 'win32'
      ? join(process.env.ProgramFiles, `PostgreSQL/${version}/bin/pg_ctl.exe`)
      : 'pg_ctl';
  let databaseRunning = false;
  try {
    await run(pgCtl, ['-D', cluster, 'status'], { windowsHide: true });
    databaseRunning = true;
  } catch {}
  if (!databaseRunning) {
    if (await portIsOpen(Number(database.port)))
      throw new Error(`Database port ${database.port} is occupied; no process was stopped.`);
    try {
      await run(
        pgCtl,
        [
          '-D',
          cluster,
          '-l',
          join(state, 'postgres-server.log'),
          '-o',
          `-h 127.0.0.1 -p ${database.port}`,
          '-w',
          'start',
        ],
        { windowsHide: true },
      );
    } catch {
      throw new Error(
        'Local PostgreSQL did not start. Check .local/postgres-server.log and Windows reserved ports.',
      );
    }
  }
  const childEnv = {
    ...process.env,
    NODE_ENV: 'development',
    DOTENV_CONFIG_PATH: runtimeFile,
    DOTENV_CONFIG_OVERRIDE: 'true',
  };
  if (!(await portIsOpen(4000))) {
    await buildBackend();
    await startNode(
      join(root, 'backend/dist/backend/src/server.js'),
      [],
      join(root, 'backend'),
      'api-preview',
      childEnv,
    );
  }
  await waitReady('http://127.0.0.1:4000/api/ready');
  if (!(await portIsOpen(Number(requestedPort)))) {
    const vite = createRequire(new URL('../frontend/package.json', import.meta.url)).resolve(
      'vite/package.json',
    );
    const entry = join(dirname(vite), 'bin/vite.js');
    await access(entry);
    await startNode(
      entry,
      ['--host', '127.0.0.1', '--port', requestedPort, '--strictPort'],
      join(root, 'frontend'),
      'frontend-preview',
      childEnv,
    );
  }
  await waitReady(`${frontend}/api/ready`);
  console.log(
    `Website: ${frontend}/\nAdmin: ${frontend}/admin\nDatabase and API are ready. Existing services were reused.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Local startup failed.');
  process.exitCode = 1;
}
