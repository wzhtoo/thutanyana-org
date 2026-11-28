import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { asyncRoute } from '../../lib/errors.js';
export function notificationsRouter(db: PrismaClient) {
  const router = Router();
  router.get(
    '/',
    asyncRoute(async (_req, res) => {
      res.json(await db.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }));
    }),
  );
  router.patch(
    '/read',
    asyncRoute(async (_req, res) => {
      await db.notification.updateMany({ where: { readAt: null }, data: { readAt: new Date() } });
      res.status(204).end();
    }),
  );
  return router;
}
