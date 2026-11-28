import express from 'express';
import { timingSafeEqual } from 'node:crypto';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import type { PrismaClient } from '@prisma/client';
import { env, smtpReady } from './config/env.js';
import { errorHandler, asyncRoute } from './lib/errors.js';
import { authRouter, requireAdmin } from './modules/auth/auth.js';
import { publicPosts, adminPosts } from './modules/posts/posts.js';
import { contactRouter, messageRouter } from './modules/messages/messages.js';
import { notificationsRouter } from './modules/notifications/notifications.js';
import type { MailReply } from './services/mail.js';
import content from '../../shared/content/wordpress.json' with { type: 'json' };

export function createApp(
  db: PrismaClient,
  options: { mailer?: (mail: MailReply) => Promise<void>; emailReady?: boolean } = {},
) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet());
  const origins = [new URL(env.FRONTEND_URL).origin];
  if (env.NODE_ENV !== 'production')
    origins.push(
      'http://127.0.0.1:5173',
      'http://localhost:5173',
      'http://127.0.0.1:5188',
      'http://localhost:5188',
    );
  app.use(cors({ origin: origins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', (req, res, next) => {
    if (env.NODE_ENV !== 'production' || ['/health', '/ready'].includes(req.path)) {
      next();
      return;
    }
    const expected = env.API_PROXY_SECRET;
    const actual = req.get('X-TN-Proxy');
    if (!expected) {
      res.status(503).json({ error: 'The API proxy has not been configured.' });
      return;
    }
    if (
      !actual ||
      Buffer.byteLength(actual) !== Buffer.byteLength(expected) ||
      !timingSafeEqual(Buffer.from(actual), Buffer.from(expected))
    ) {
      res.status(403).json({ error: 'Use the website API endpoint.' });
      return;
    }
    next();
  });
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      limit: 180,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many requests. Please wait a moment.' },
    }),
  );
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (
        req.get('X-Requested-With') !== 'ThutaNyana' ||
        !origins.includes(req.get('origin') ?? '')
      ) {
        res.status(403).json({ error: 'Request origin is not allowed.' });
        return;
      }
    }
    next();
  });
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.get(
    '/api/ready',
    asyncRoute(async (_req, res) => {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: 'ready' });
    }),
  );
  app.use('/api/auth', authRouter(db));
  app.use('/api/posts', publicPosts(db));
  app.get(
    '/api/pages/:slug',
    asyncRoute(async (req, res) => {
      const page = await db.page.findUnique({ where: { slug: req.params.slug } });
      if (!page) {
        res.status(404).json({ error: 'Page not found.' });
        return;
      }
      res.json(page);
    }),
  );
  app.get('/api/media', (_req, res) => {
    res.json(content.media);
  });
  app.use('/api/contact', contactRouter(db));
  app.use('/api/admin', requireAdmin(db));
  app.use('/api/admin/posts', adminPosts(db));
  app.use(
    '/api/admin/messages',
    messageRouter(db, options.mailer, options.emailReady ?? smtpReady),
  );
  app.use('/api/admin/notifications', notificationsRouter(db));
  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found.' });
  });
  app.use(errorHandler);
  return app;
}
