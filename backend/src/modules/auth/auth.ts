import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { PrismaClient } from '@prisma/client';
import { rateLimit } from 'express-rate-limit';
import { env, smtpReady } from '../../config/env.js';
import { asyncRoute, HttpError } from '../../lib/errors.js';
import { apiPrefix } from '../../../../shared/contracts/routes.js';
import { loginInput, type AuthUser } from '../../../../shared/contracts/auth.js';
import { recoveryRouter } from './recovery.js';
import { sendMail, type OutgoingMail } from '../../services/mail.js';
import { hashToken } from './tokens.js';
import { lockUser } from './user-lock.js';

declare global {
  namespace Express {
    interface Request {
      admin?: AuthUser;
    }
  }
}
const cookie = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: apiPrefix,
};
const cookieName = 'tn_session';
const lifetime = 1000 * 60 * 60 * 8;

export function requireAdmin(db: PrismaClient): RequestHandler {
  return asyncRoute(async (req, _res, next) => {
    const token: unknown = req.cookies?.[cookieName];
    if (typeof token !== 'string' || token.length !== 64)
      throw new HttpError(401, 'Please sign in to continue.');
    const session = await db.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt <= new Date())
      throw new HttpError(401, 'Your session has expired. Please sign in again.');
    req.admin = { id: session.user.id, name: session.user.name, email: session.user.email };
    next();
  });
}

export function authRouter(
  db: PrismaClient,
  options: {
    mailer?: (mail: OutgoingMail) => Promise<void>;
    emailReady?: boolean;
  } = {},
) {
  const router = Router();
  router.use(
    recoveryRouter(db, {
      mailer: options.mailer ?? sendMail,
      emailReady: options.emailReady ?? smtpReady,
      clearSession: (res) => res.clearCookie(cookieName, cookie),
    }),
  );
  router.post(
    '/login',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many attempts. Try again in 15 minutes.' },
    }),
    asyncRoute(async (req, res) => {
      const input = loginInput.parse(req.body);
      const user = await db.user.findUnique({ where: { email: input.email.toLowerCase() } });
      // A fixed cost hash keeps unknown-email verification comparable to a real account.
      const dummy = '$2b$12$nYh05LkJW4R7D4TjRafhPeTeDr1Y8KPrCcM24T4.YyJVsYnO0C8Fe';
      const valid = await bcrypt.compare(input.password, user?.passwordHash ?? dummy);
      if (!user || !valid) throw new HttpError(401, 'Email or password is incorrect.');
      const token = randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + lifetime);
      await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
      await db.$transaction(async (tx) => {
        // Serialize with password reset so an old password cannot create a new session after reset.
        await lockUser(tx, user.id);
        const current = await tx.user.findUnique({ where: { id: user.id } });
        if (!current || current.passwordHash !== user.passwordHash)
          throw new HttpError(401, 'Email or password is incorrect.');
        await tx.session.create({
          data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
        });
      });
      res.cookie(cookieName, token, { ...cookie, maxAge: lifetime });
      res.json({ id: user.id, name: user.name, email: user.email });
    }),
  );
  router.get('/me', requireAdmin(db), (req, res) => {
    res.json(req.admin);
  });
  router.post(
    '/logout',
    asyncRoute(async (req, res) => {
      const token = req.cookies?.[cookieName];
      if (typeof token === 'string')
        await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
      res.clearCookie(cookieName, cookie).status(204).end();
    }),
  );
  return router;
}
