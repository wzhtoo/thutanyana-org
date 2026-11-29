import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import type { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';
import { articleHead } from '../../api/article.js';

const origin = 'http://localhost:5173';
function fixture() {
  let count = 0;
  const posts: any[] = [];
  const messages: any[] = [];
  const replies: any[] = [];
  const alerts: any[] = [];
  const sessions: any[] = [];
  const user = {
    id: 'admin-1',
    name: 'Editor',
    email: 'editor@example.test',
    passwordHash: bcrypt.hashSync('correct-password-2026', 4),
  };
  const db = {
    user: {
      findUnique: async ({ where }: any) =>
        where.email === user.email || where.id === user.id ? user : null,
    },
    $queryRaw: async () => [{ id: user.id }],
    $transaction: async (action: any) => action(db),
    session: {
      findUnique: async ({ where }: any) => {
        const s = sessions.find((s) => s.tokenHash === where.tokenHash);
        return s ? { ...s, user } : null;
      },
      create: async ({ data }: any) => {
        sessions.push(data);
        return data;
      },
      deleteMany: async ({ where }: any) => {
        if (where.tokenHash) {
          const idx = sessions.findIndex((s) => s.tokenHash === where.tokenHash);
          if (idx >= 0) sessions.splice(idx, 1);
        }
        return { count: 0 };
      },
    },
    post: {
      findMany: async ({ where }: any) => posts.filter((p) => !where || p.status === where.status),
      findFirst: async ({ where }: any) =>
        posts.find((p) => p.slug === where.slug && p.status === where.status),
      findUnique: async ({ where }: any) => posts.find((p) => p.id === where.id),
      create: async ({ data }: any) => {
        const p = { ...data, id: `post-${++count}` };
        posts.push(p);
        return p;
      },
      update: async ({ where, data }: any) => {
        const p = posts.find((p) => p.id === where.id);
        Object.assign(p, data);
        return p;
      },
    },
    message: {
      create: async ({ data }: any) => {
        const m = { ...data, id: `message-${++count}`, createdAt: new Date(), replies: [] };
        messages.push(m);
        alerts.push({
          id: `alert-${count}`,
          title: data.alerts.create.title,
          messageId: m.id,
          readAt: null,
        });
        return m;
      },
      findMany: async () => messages,
      findUnique: async ({ where }: any) => messages.find((m) => m.id === where.id),
      update: async ({ where, data }: any) => {
        const m = messages.find((m) => m.id === where.id);
        Object.assign(m, data);
        return m;
      },
    },
    reply: {
      findUnique: async ({ where }: any) => replies.find((r) => r.requestId === where.requestId),
      create: async ({ data }: any) => {
        const r = { ...data, id: `reply-${++count}`, status: 'SENDING' };
        replies.push(r);
        return r;
      },
      update: async ({ where, data }: any) => {
        const r = replies.find((r) => r.id === where.id);
        Object.assign(r, data);
        return r;
      },
    },
    notification: {
      findMany: async () => alerts,
      updateMany: async ({ data }: any) => {
        alerts.forEach((a) => Object.assign(a, data));
        return { count: alerts.length };
      },
    },
    page: { findUnique: async () => null },
  };
  return { db: db as unknown as PrismaClient, posts, messages, replies, alerts, sessions };
}
function write(req: request.Test) {
  return req.set('Origin', origin).set('X-Requested-With', 'ThutaNyana');
}
async function login(app: ReturnType<typeof createApp>) {
  const agent = request.agent(app);
  await write(agent.post('/api/auth/login'))
    .send({ email: 'editor@example.test', password: 'correct-password-2026' })
    .expect(200);
  return agent;
}

test('local preview accepts both default and fallback ports without accepting foreign origins', async () => {
  const app = createApp(fixture().db);
  for (const previewOrigin of [
    'http://127.0.0.1:5188',
    'http://localhost:5188',
    'http://127.0.0.1:5189',
    'http://localhost:5189',
  ]) {
    await request(app)
      .post('/api/auth/login')
      .set('Origin', previewOrigin)
      .set('X-Requested-With', 'ThutaNyana')
      .send({ email: 'editor@example.test', password: 'correct-password-2026' })
      .expect(200)
      .expect('Access-Control-Allow-Origin', previewOrigin);
  }
  for (const blockedOrigin of [
    'https://example.org',
    'http://127.0.0.1.example.org:5189',
    'http://192.168.1.20:5189',
    'http://localhost:5190',
  ]) {
    await request(app)
      .post('/api/auth/login')
      .set('Origin', blockedOrigin)
      .set('X-Requested-With', 'ThutaNyana')
      .send({ email: 'editor@example.test', password: 'correct-password-2026' })
      .expect(403);
  }
});

test('session auth, cross-origin protection, draft/publish/archive lifecycle and logout', async () => {
  const f = fixture();
  const app = createApp(f.db);
  await request(app).get('/api/admin/posts').expect(401);
  await request(app)
    .post('/api/auth/login')
    .send({ email: 'editor@example.test', password: 'correct-password-2026' })
    .expect(403);
  await write(request(app).post('/api/auth/login'))
    .send({ email: 'editor@example.test', password: 'wrong' })
    .expect(401);
  const agent = await login(app);
  assert.equal(f.sessions.length, 1);
  assert.equal(f.sessions[0].tokenHash.length, 64);
  await agent
    .get('/api/auth/me')
    .expect(200)
    .expect((r) => assert.equal(r.body.email, 'editor@example.test'));
  const payload = {
    title: 'Research in Myanmar',
    slug: 'research-in-myanmar',
    content: '## A useful finding\n\nThis is a research article.',
    status: 'DRAFT',
  };
  const created = await write(agent.post('/api/admin/posts')).send(payload).expect(201);
  const id = created.body.id;
  await request(app)
    .get('/api/posts')
    .expect(200)
    .expect((r) => assert.equal(r.body.length, 0));
  await write(agent.put(`/api/admin/posts/${id}`))
    .send({ ...payload, status: 'PUBLISHED' })
    .expect(200);
  const published = f.posts[0].publishedAt;
  assert.ok(published instanceof Date);
  await request(app)
    .get('/api/posts/research-in-myanmar')
    .expect(200)
    .expect((r) => assert.equal(r.body.title, payload.title));
  await write(agent.put(`/api/admin/posts/${id}`))
    .send({ ...payload, title: 'Updated', status: 'PUBLISHED' })
    .expect(200);
  assert.equal(f.posts[0].publishedAt, published);
  await write(agent.put(`/api/admin/posts/${id}`))
    .send({ ...payload, status: 'ARCHIVED' })
    .expect(200);
  await request(app).get('/api/posts/research-in-myanmar').expect(404);
  await write(agent.post('/api/admin/posts'))
    .send({ ...payload, status: 'PUBLISHED', content: '' })
    .expect(400);
  await agent
    .post('/api/admin/posts')
    .set('Origin', 'https://untrusted.example')
    .set('X-Requested-With', 'ThutaNyana')
    .send(payload)
    .expect(403);
  await write(agent.post('/api/auth/logout')).expect(204);
  await agent.get('/api/auth/me').expect(401);
});
test('contact stores a message and notification, SMTP replies are idempotent, failures remain visible', async () => {
  const f = fixture();
  const deliveries: any[] = [];
  const app = createApp(f.db, {
    emailReady: true,
    mailer: async (m) => {
      if (m.text === 'Fail deliberately') throw Error('provider unavailable');
      deliveries.push(m);
    },
  });
  await write(request(app).post('/api/contact'))
    .send({
      name: 'Research partner',
      email: 'partner@example.test',
      subject: 'Training request',
      body: 'We would like to discuss research training.',
    })
    .expect(201);
  assert.equal(f.messages.length, 1);
  assert.equal(f.alerts.length, 1);
  await write(request(app).post('/api/contact'))
    .send({
      name: 'Bot',
      email: 'bot@example.test',
      subject: 'Spam',
      body: 'This is a honeypot test.',
      website: 'spam.example',
    })
    .expect(202);
  assert.equal(f.messages.length, 1);
  await write(request(app).post('/api/contact'))
    .send({ name: 'A', email: 'invalid', subject: '', body: 'short' })
    .expect(400);
  const agent = await login(app);
  const id = f.messages[0].id;
  const body = {
    body: 'Thank you. Let us arrange a conversation.',
    requestId: 'd3fbe4d9-a769-41fe-ae97-8a49b9d9ab8b',
  };
  await write(agent.post(`/api/admin/messages/${id}/reply`))
    .send(body)
    .expect(200);
  await write(agent.post(`/api/admin/messages/${id}/reply`))
    .send(body)
    .expect(200);
  assert.equal(deliveries.length, 1);
  assert.equal(f.replies[0].status, 'SENT');
  await write(agent.post(`/api/admin/messages/${id}/reply`))
    .send({ body: 'Fail deliberately', requestId: 'a3fbe4d9-a769-41fe-ae97-8a49b9d9ab8b' })
    .expect(502);
  assert.equal(f.replies[1].status, 'FAILED');
  await write(agent.patch('/api/admin/notifications/read')).expect(204);
  assert.ok(f.alerts[0].readAt);
  const disabled = createApp(f.db);
  const agent2 = await login(disabled);
  await write(agent2.post(`/api/admin/messages/${id}/reply`))
    .send(body)
    .expect(503);
});
test('social share HTML escapes titles and emits absolute Open Graph and Twitter image metadata', () => {
  const result = articleHead(
    '<html><head><title>Old</title><meta name="description" content="Old"></head></html>',
    {
      title: 'Research <script>bad</script>',
      excerpt: 'A "quoted" study',
      coverImage: '/media/study.jpg',
      slug: 'study',
    },
    'https://thutanyana.org',
  );
  assert.ok(result.includes('og:title'));
  assert.ok(result.includes('https://thutanyana.org/media/study.jpg'));
  assert.ok(result.includes('twitter:card'));
  assert.ok(!result.includes('<script>'));
  assert.ok(result.includes('&lt;script&gt;'));
});

test('password recovery is explicit when unavailable, rejects foreign origins, and limits anonymous requests', async () => {
  const disabled = createApp(fixture().db, { emailReady: false });
  await request(disabled).get('/api/auth/options').expect(200).expect({ passwordReset: false });
  for (const email of ['editor@example.test', 'unknown@example.test'])
    await write(request(disabled).post('/api/auth/forgot-password')).send({ email }).expect(503);
  const app = createApp(fixture().db, { emailReady: true, accountMailer: async () => {} });
  await request(app).get('/api/auth/options').expect(200).expect({ passwordReset: true });
  await request(app)
    .post('/api/auth/forgot-password')
    .set('Origin', 'https://untrusted.example')
    .set('X-Requested-With', 'ThutaNyana')
    .send({ email: 'unknown@example.test' })
    .expect(403);
  for (let i = 0; i < 5; i++)
    await write(request(app).post('/api/auth/forgot-password'))
      .send({ email: 'unknown@example.test' })
      .expect(202);
  await write(request(app).post('/api/auth/forgot-password'))
    .send({ email: 'unknown@example.test' })
    .expect(429);
});
