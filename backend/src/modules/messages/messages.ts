import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { asyncRoute, HttpError } from '../../lib/errors.js';
import { sendReply } from '../../services/mail.js';
import type { MailReply } from '../../services/mail.js';
export const contactInput = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(200),
  body: z.string().trim().min(10).max(10000),
  website: z.string().max(200).optional().default(''),
});

export function contactRouter(db: PrismaClient) {
  const router = Router();
  router.post(
    '/',
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 8,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many messages. Please try again later.' },
    }),
    asyncRoute(async (req, res) => {
      const { website, ...data } = contactInput.parse(req.body);
      if (website) {
        res.status(202).json({ success: true });
        return;
      }
      await db.message.create({
        data: { ...data, alerts: { create: { title: `New message from ${data.name}` } } },
      });
      res.status(201).json({ success: true });
    }),
  );
  return router;
}

export function messageRouter(
  db: PrismaClient,
  mailer: (mail: MailReply) => Promise<void> = sendReply,
  emailReady = false,
) {
  const router = Router();
  router.get(
    '/',
    asyncRoute(async (_req, res) => {
      res.json({
        emailReady,
        messages: await db.message.findMany({
          orderBy: { createdAt: 'desc' },
          include: { replies: { orderBy: { createdAt: 'asc' } } },
          take: 500,
        }),
      });
    }),
  );
  router.patch(
    '/:id/read',
    asyncRoute(async (req, res) => {
      res.json(
        await db.message.update({ where: { id: req.params.id }, data: { readAt: new Date() } }),
      );
    }),
  );
  router.post(
    '/:id/reply',
    asyncRoute(async (req, res) => {
      if (!emailReady) throw new HttpError(503, 'Configure SMTP to send email replies.');
      const input = z
        .object({ body: z.string().trim().min(2).max(20000), requestId: z.string().uuid() })
        .parse(req.body);
      const message = await db.message.findUnique({ where: { id: req.params.id } });
      if (!message) throw new HttpError(404, 'Message not found.');
      const prior = await db.reply.findUnique({ where: { requestId: input.requestId } });
      if (prior) {
        if (prior.messageId !== message.id || prior.body !== input.body)
          throw new HttpError(409, 'This request ID was used for another reply.');
        res.status(prior.status === 'SENT' ? 200 : 409).json(prior);
        return;
      }
      const reply = await db.reply.create({
        data: { messageId: message.id, requestId: input.requestId, body: input.body },
      });
      try {
        await mailer({
          to: message.email,
          subject: `Re: ${message.subject}`,
          text: input.body,
          messageId: reply.id,
        });
        res.json(
          await db.reply.update({
            where: { id: reply.id },
            data: { status: 'SENT', sentAt: new Date() },
          }),
        );
      } catch {
        await db.reply.update({
          where: { id: reply.id },
          data: {
            status: 'FAILED',
            error: 'SMTP delivery failed. Check mail provider delivery logs before retrying.',
          },
        });
        throw new HttpError(
          502,
          'Email delivery failed. Check provider logs before retrying to avoid duplicate mail.',
        );
      }
    }),
  );
  return router;
}
