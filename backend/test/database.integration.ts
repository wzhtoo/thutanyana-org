import 'dotenv/config';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { createDb } from '../src/lib/db.js';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import proxy from '../../api/proxy.js';
import { hashToken } from '../src/modules/auth/tokens.js';
import { env } from '../src/config/env.js';
import type { OutgoingMail } from '../src/services/mail.js';
test('PostgreSQL migrations, idempotent seed, session, publishing and contact relations', async () => {
  const db = createDb();
  const suffix = randomUUID();
  const email = `integration-${suffix}@example.test`;
  let userId: string | undefined;
  let postId: string | undefined;
  let messageId: string | undefined;
  let apiServer: Server | undefined;
  let proxyServer: Server | undefined;
  const previousBackend = process.env.BACKEND_URL;
  try {
    assert.equal(await db.page.count(), 18);
    assert.ok((await db.post.count({ where: { wordpressId: { not: null } } })) >= 9);
    const user = await db.user.create({
      data: {
        email,
        name: 'Integration',
        passwordHash: await bcrypt.hash('integration-password-2026', 4),
      },
    });
    userId = user.id;
    const app = createApp(db);
    apiServer = app.listen(0, '127.0.0.1');
    await once(apiServer, 'listening');
    process.env.BACKEND_URL = `http://127.0.0.1:${(apiServer.address() as AddressInfo).port}`;
    proxyServer = createServer((req, res) => {
      const proxied = Object.assign(req, {
        query: { path: (req.url || '').replace(/^\/api\//, '') },
      });
      void proxy(proxied, res);
    }).listen(0, '127.0.0.1');
    await once(proxyServer, 'listening');
    const agent = request.agent(proxyServer);
    const write = (r: request.Test) =>
      r.set('Origin', 'http://localhost:5173').set('X-Requested-With', 'ThutaNyana');
    await write(agent.post('/api/auth/login'))
      .send({ email, password: 'integration-password-2026' })
      .expect(200);
    await agent.get('/api/auth/me').expect(200);
    const slug = `integration-${suffix}`;
    const body = {
      title: 'Integration resource',
      slug,
      content: 'A persisted article.',
      status: 'PUBLISHED',
    };
    const response = await write(agent.post('/api/admin/posts')).send(body).expect(201);
    postId = response.body.id;
    await request(app).get(`/api/posts/${slug}`).expect(200);
    assert.equal((await db.post.findUniqueOrThrow({ where: { id: postId } })).status, 'PUBLISHED');
    await write(agent.put(`/api/admin/posts/${postId}`))
      .send({ ...body, status: 'DRAFT' })
      .expect(200);
    await request(app).get(`/api/posts/${slug}`).expect(404);
    await write(request(proxyServer).post('/api/contact'))
      .send({
        name: 'Integration',
        email,
        subject: 'Integration test',
        body: 'Verify message persistence and notification relation.',
      })
      .expect(201);
    const message = await db.message.findFirstOrThrow({
      where: { email },
      include: { alerts: true },
    });
    messageId = message.id;
    assert.equal(message.alerts.length, 1);
    await write(agent.post('/api/auth/logout')).expect(204);
    await agent.get('/api/auth/me').expect(401);
  } finally {
    proxyServer?.closeAllConnections();
    apiServer?.closeAllConnections();
    if (proxyServer) await new Promise<void>((resolve) => proxyServer!.close(() => resolve()));
    if (apiServer) await new Promise<void>((resolve) => apiServer!.close(() => resolve()));
    if (previousBackend === undefined) delete process.env.BACKEND_URL;
    else process.env.BACKEND_URL = previousBackend;
    if (messageId) await db.message.delete({ where: { id: messageId } });
    if (postId) await db.post.delete({ where: { id: postId } });
    if (userId) await db.user.delete({ where: { id: userId } });
    await db.$disconnect();
  }
});

test('password recovery persists hashed expiring tokens, consumes once atomically and revokes every session', async () => {
  const db = createDb();
  const email = `recovery-${randomUUID()}@example.test`;
  const oldPassword = 'old-integration-password';
  const newPassword = 'new-integration-password';
  const deliveries: OutgoingMail[] = [];
  let userId: string | undefined;
  const write = (r: request.Test) =>
    r.set('Origin', 'http://localhost:5173').set('X-Requested-With', 'ThutaNyana');
  async function waitForMail(count: number) {
    for (let i = 0; i < 60 && deliveries.length < count; i++)
      await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(deliveries.length, count, 'expected queued account email');
    const match = deliveries[count - 1]!.text.match(/http[^\s]+/);
    assert.ok(match);
    const url = new URL(match[0]);
    assert.equal(
      url.origin,
      new URL(env.FRONTEND_URL).origin,
      'never trust the request Host for reset links',
    );
    assert.equal(url.pathname, '/admin/reset-password');
    assert.equal(url.search, '', 'token must not appear in HTTP query parameters');
    const token = new URLSearchParams(url.hash.slice(1)).get('token');
    assert.match(token!, /^[a-f0-9]{64}$/);
    return token!;
  }
  try {
    const user = await db.user.create({
      data: { email, name: 'Recovery test', passwordHash: await bcrypt.hash(oldPassword, 4) },
    });
    userId = user.id;
    const app = createApp(db, {
      emailReady: true,
      accountMailer: async (mail) => {
        deliveries.push(mail);
      },
    });
    const first = request.agent(app);
    const second = request.agent(app);
    for (const agent of [first, second])
      await write(agent.post('/api/auth/login')).send({ email, password: oldPassword }).expect(200);
    const unknown = await write(request(app).post('/api/auth/forgot-password'))
      .send({ email: 'unknown@example.test' })
      .expect(202);
    const known = await write(request(app).post('/api/auth/forgot-password'))
      .set('Host', 'attacker.example')
      .send({ email })
      .expect(202);
    assert.deepEqual(known.body, unknown.body);
    const token = await waitForMail(1);
    const saved = await db.passwordReset.findUniqueOrThrow({ where: { userId } });
    assert.equal(saved.tokenHash, hashToken(token));
    assert.notEqual(saved.tokenHash, token);
    assert.ok(saved.expiresAt.getTime() - saved.createdAt.getTime() === 15 * 60_000);
    await first.get('/api/auth/me').expect(200); // A request must not lock out the administrator.
    await request(app).get(`/api/auth/reset-password?token=${token}`).expect(404);
    assert.ok(
      await db.passwordReset.findUnique({ where: { userId } }),
      'email scanners/GET cannot consume a token',
    );
    const payload = { token, password: newPassword, confirmPassword: newPassword };
    await write(request(app).post('/api/auth/reset-password'))
      .send({ ...payload, confirmPassword: 'mismatch' })
      .expect(400);
    await write(request(app).post('/api/auth/reset-password'))
      .send({ ...payload, password: 'short', confirmPassword: 'short' })
      .expect(400);
    // Both requests can see a valid token initially; the transaction must permit exactly one winner.
    const outcomes = await Promise.all(
      [1, 2].map(() => write(request(app).post('/api/auth/reset-password')).send(payload)),
    );
    assert.deepEqual(outcomes.map((result) => result.status).sort(), [204, 400]);
    assert.equal(await db.passwordReset.count({ where: { userId } }), 0);
    assert.equal(await db.session.count({ where: { userId } }), 0);
    for (const agent of [first, second]) await agent.get('/api/auth/me').expect(401);
    await write(request(app).post('/api/auth/reset-password')).send(payload).expect(400);
    await write(request(app).post('/api/auth/login'))
      .send({ email, password: oldPassword })
      .expect(401);
    await write(request(app).post('/api/auth/login'))
      .send({ email, password: newPassword })
      .expect(200);
    const updated = await db.user.findUniqueOrThrow({ where: { id: userId } });
    assert.equal(await bcrypt.compare(newPassword, updated.passwordHash), true);
    assert.ok(deliveries.some((mail) => mail.subject.includes('was changed')));
    assert.ok(deliveries.every((mail) => !mail.text.includes(newPassword)));

    const expiredToken = randomBytes(32).toString('hex');
    await db.passwordReset.create({
      data: {
        userId,
        tokenHash: hashToken(expiredToken),
        expiresAt: new Date(0),
        createdAt: new Date(Date.now() - 120_000),
      },
    });
    await write(request(app).post('/api/auth/reset-password'))
      .send({ ...payload, token: expiredToken })
      .expect(400);
    await write(request(app).post('/api/auth/forgot-password')).send({ email }).expect(202);
    const fresh = await waitForMail(3); // reset email + change notice + fresh reset email
    await write(request(app).post('/api/auth/reset-password'))
      .send({ ...payload, token: expiredToken })
      .expect(400);
    assert.notEqual(fresh, token);

    // Check the persisted cooldown even across distinct app instances/IP limit stores.
    const stillCurrent = await db.passwordReset.findUniqueOrThrow({ where: { userId } });
    const secondApp = createApp(db, {
      emailReady: true,
      accountMailer: async () => {
        throw Error('cooldown must prevent delivery');
      },
    });
    await write(request(secondApp).post('/api/auth/forgot-password')).send({ email }).expect(202);
    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.equal(
      (await db.passwordReset.findUniqueOrThrow({ where: { userId } })).tokenHash,
      stillCurrent.tokenHash,
    );

    await db.passwordReset.update({
      where: { userId },
      data: { createdAt: new Date(Date.now() - 120_000) },
    });
    const failureApp = createApp(db, {
      emailReady: true,
      accountMailer: async () => {
        throw Error('synthetic mail failure');
      },
    });
    await write(request(failureApp).post('/api/auth/forgot-password')).send({ email }).expect(202);
    for (let i = 0; i < 60; i++) {
      const record = await db.passwordReset.findUniqueOrThrow({ where: { userId } });
      if (record.expiresAt.getTime() === 0) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.equal(
      (await db.passwordReset.findUniqueOrThrow({ where: { userId } })).expiresAt.getTime(),
      0,
    );
  } finally {
    if (userId) await db.user.delete({ where: { id: userId } });
    await db.$disconnect();
  }
});
