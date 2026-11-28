import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { asyncRoute, HttpError } from '../../lib/errors.js';

const image = z
  .string()
  .max(2000)
  .refine(
    (v) => !v || /^\/media\/[\w\-./%\u1000-\u109f]+$/u.test(v) || /^https:\/\//i.test(v),
    'Use a media path or HTTPS image URL.',
  );
const localized = z.object({
  title: z.string().max(700),
  excerpt: z.string().max(1000),
  content: z.string().max(200000),
  format: z.enum(['html', 'markdown']).default('markdown'),
});
export const postInput = z
  .object({
    title: z.string().trim().min(1, 'A title is required.').max(700),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(600)
      .regex(
        /^[a-z0-9%\-\u1000-\u109f\u4e00-\u9fff]+$/u,
        'Use lowercase letters, numbers and hyphens in the slug.',
      ),
    excerpt: z.string().max(1000).default(''),
    content: z.string().max(200000).default(''),
    coverImage: image.default(''),
    category: z.string().trim().min(1).max(100).default('Resources'),
    locale: z.enum(['en', 'my', 'zh']).default('en'),
    format: z.enum(['markdown', 'html']).default('markdown'),
    tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
    translations: z
      .object({ en: localized.optional(), my: localized.optional(), zh: localized.optional() })
      .default({}),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  })
  .superRefine((value, ctx) => {
    if (value.status === 'PUBLISHED' && !value.content.trim())
      ctx.addIssue({
        code: 'custom',
        path: ['content'],
        message: 'Add content before publishing.',
      });
  });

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
