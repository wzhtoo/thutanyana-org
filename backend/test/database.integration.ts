import 'dotenv/config';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { createDb } from '../src/lib/db.js';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import proxy from '../../api/proxy.js';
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
