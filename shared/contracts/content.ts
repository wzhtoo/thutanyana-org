import { z } from 'zod';
export const locales = ['en', 'my', 'zh'] as const;
export const postStatuses = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export const contactLimits = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 2, max: 200 },
  body: { min: 10, max: 10000 },
} as const;
const image = z
  .string()
  .max(2000)
  .refine(
    (v) => !v || /^\/media\/[\w\-./%\u1000-\u109f]+$/u.test(v) || /^https:\/\//i.test(v),
    'Use a media path or HTTPS image URL.',
  );
export const translationInput = z.object({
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
    locale: z.enum(locales).default('en'),
    format: z.enum(['markdown', 'html']).default('markdown'),
    tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
    translations: z
      .object({
        en: translationInput.optional(),
        my: translationInput.optional(),
        zh: translationInput.optional(),
      })
      .default({}),
    status: z.enum(postStatuses).default('DRAFT'),
  })
  .superRefine((value, ctx) => {
    if (value.status === 'PUBLISHED' && !value.content.trim())
      ctx.addIssue({
        code: 'custom',
        path: ['content'],
        message: 'Add content before publishing.',
      });
  });

export const contactInput = z.object({
  name: z.string().trim().min(contactLimits.name.min).max(contactLimits.name.max),
  email: z.string().trim().email().max(contactLimits.email.max),
  subject: z.string().trim().min(contactLimits.subject.min).max(contactLimits.subject.max),
  body: z.string().trim().min(contactLimits.body.min).max(contactLimits.body.max),
  website: z.string().max(200).optional().default(''),
});

export type Locale = (typeof locales)[number];
export const isLocale = (value: string): value is Locale =>
  locales.some((locale) => locale === value);
export type PostStatus = (typeof postStatuses)[number];
export type Translation = z.output<typeof translationInput>;
export type PostInput = z.output<typeof postInput>;
export type ContactInput = z.output<typeof contactInput>;
