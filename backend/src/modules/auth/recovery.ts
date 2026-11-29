import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router, type Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import { rateLimit } from 'express-rate-limit';
import {
  authPolicy,
  forgotPasswordInput,
  resetPasswordInput,
} from '../../../../shared/contracts/auth.js';
import { env } from '../../config/env.js';
import { asyncRoute, HttpError } from '../../lib/errors.js';
import type { OutgoingMail } from '../../services/mail.js';
import { hashToken } from './tokens.js';
import { lockUser } from './user-lock.js';

const invalidLink = () =>
  new HttpError(400, 'This reset link is invalid or has expired. Request a new link.');
const accepted = {
  message: 'If this email matches an administrator account, a reset link will be sent.',
};

export function recoveryRouter(
  db: PrismaClient,
  options: {
    mailer: (mail: OutgoingMail) => Promise<void>;
    emailReady: boolean;
    clearSession: (res: Response) => void;
  },
) {
  const router = Router();
  router.get('/options', (_req, res) => res.json({ passwordReset: options.emailReady }));
  router.post(
    '/forgot-password',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 5,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many requests. Try again in 15 minutes.' },
    }),
    asyncRoute(async (req, res) => {
      const { email } = forgotPasswordInput.parse(req.body);
      if (!options.emailReady)
        throw new HttpError(503, 'Password recovery is unavailable. Contact your administrator.');
      // Respond before account lookup/email work so account existence and SMTP latency are not exposed.
      res.status(202).json(accepted);
      void issueReset(email).catch(() => console.error('Password recovery delivery failed.'));
    }),
  );

  async function issueReset(email: string) {
    const user = await db.user.findUnique({ where: { email } });
    if (!user) return;
    const token = randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const issued = await db.$transaction(async (tx) => {
      // Persist the per-account cooldown across restarts; simultaneous requests share this lock.
      await lockUser(tx, user.id);
      const previous = await tx.passwordReset.findUnique({ where: { userId: user.id } });
      const now = new Date();
      if (previous && now.getTime() - previous.createdAt.getTime() < 60_000) return false;
      const data = {
        tokenHash,
        expiresAt: new Date(now.getTime() + authPolicy.resetMinutes * 60_000),
        createdAt: now,
      };
      await tx.passwordReset.upsert({
        where: { userId: user.id },
        create: { userId: user.id, ...data },
        update: data,
      });
      return true;
    });
    if (!issued) return;
    const url = new URL('/admin/reset-password', env.FRONTEND_URL);
    // A URL fragment keeps the secret out of HTTP access logs and referrer headers.
    url.hash = new URLSearchParams({ token }).toString();
    try {
      await options.mailer({
        to: user.email,
        subject: 'Reset your Thuta Nyana password',
        text: `A password reset was requested for your Thuta Nyana administrator account.\n\n${url.href}\n\nThis link expires in ${authPolicy.resetMinutes} minutes and can only be used once. If you did not request this, ignore this email. Your password has not changed.`,
      });
    } catch (error) {
      // Invalidate an undelivered link; retain the cooldown until its minute elapses.
      await db.passwordReset.updateMany({
        where: { userId: user.id, tokenHash },
        data: { expiresAt: new Date(0) },
      });
      throw error;
    }
  }

  router.post(
    '/reset-password',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many attempts. Try again in 15 minutes.' },
    }),
    asyncRoute(async (req, res) => {
      const input = resetPasswordInput.parse(req.body);
      const tokenHash = hashToken(input.token);
      const reset = await db.passwordReset.findUnique({ where: { tokenHash } });
      if (!reset || reset.expiresAt <= new Date()) throw invalidLink();
      const passwordHash = await bcrypt.hash(input.password, 12);
      const user = await db.$transaction(async (tx) => {
        await lockUser(tx, reset.userId);
        const consumed = await tx.passwordReset.deleteMany({
          where: { userId: reset.userId, tokenHash, expiresAt: { gt: new Date() } },
        });
        if (consumed.count !== 1) throw invalidLink();
        const updated = await tx.user.update({
          where: { id: reset.userId },
          data: { passwordHash },
        });
        await tx.session.deleteMany({ where: { userId: reset.userId } });
        return updated;
      });
      options.clearSession(res);
      res.status(204).end();
      void options
        .mailer({
          to: user.email,
          subject: 'Your Thuta Nyana password was changed',
          text: 'Your administrator password has been changed and all previous sessions have been signed out. Sign in again with your new password. If you did not make this change, contact your administrator immediately.',
        })
        .catch(() => console.error('Password change notification delivery failed.'));
    }),
  );
  return router;
}
