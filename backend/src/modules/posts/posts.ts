import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { asyncRoute, HttpError } from '../../lib/errors.js';

import { postInput } from '../../../../shared/contracts/content.js';
export { postInput } from '../../../../shared/contracts/content.js';

export function publicPosts(db: PrismaClient) {
  const router = Router();
  router.get(
    '/',
    asyncRoute(async (_req, res) => {
      res.json(
        await db.post.findMany({
          where: { status: 'PUBLISHED' },
          orderBy: { publishedAt: 'desc' },
          take: 500,
        }),
      );
    }),
  );
  router.get(
    '/:slug',
    asyncRoute(async (req, res) => {
      const post = await db.post.findFirst({
        where: { slug: req.params.slug, status: 'PUBLISHED' },
      });
      if (!post) throw new HttpError(404, 'Article not found.');
      res.json(post);
    }),
  );
  return router;
}
export function adminPosts(db: PrismaClient) {
  const router = Router();
  router.get(
    '/',
    asyncRoute(async (_req, res) => {
      res.json(await db.post.findMany({ orderBy: { updatedAt: 'desc' }, take: 1000 }));
    }),
  );
  router.post(
    '/',
    asyncRoute(async (req, res) => {
      const data = postInput.parse(req.body);
      const post = await db.post.create({
        data: {
          ...data,
          authorId: req.admin!.id,
          publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        },
      });
      res.status(201).json(post);
    }),
  );
  router.put(
    '/:id',
    asyncRoute(async (req, res) => {
      const data = postInput.parse(req.body);
      const existing = await db.post.findUnique({ where: { id: req.params.id } });
      if (!existing) throw new HttpError(404, 'Article not found.');
      res.json(
        await db.post.update({
          where: { id: existing.id },
          data: {
            ...data,
            publishedAt:
              data.status === 'PUBLISHED'
                ? (existing.publishedAt ?? new Date())
                : existing.publishedAt,
          },
        }),
      );
    }),
  );
  return router;
}
