import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import snapshot from '../shared/content/wordpress.json';
type Request = IncomingMessage & { query: Record<string, string | string[] | undefined> };
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
export function articleHead(
  html: string,
  post: { title: string; excerpt: string; coverImage: string; slug: string },
  origin: string,
) {
  const url = `${origin}/resources/${post.slug}`;
  const title = escape(`${post.title} | Thuta Nyana`);
  const description = escape(post.excerpt || 'Research and insights from Thuta Nyana.');
  const image = post.coverImage
    ? new URL(post.coverImage, origin).href
    : `${origin}/media/brand/logo.png`;
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description"[^>]*>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(
      '</head>',
      `<link rel="canonical" href="${escape(url)}"/><meta property="og:type" content="article"/><meta property="og:site_name" content="Thuta Nyana"/><meta property="og:title" content="${title}"/><meta property="og:description" content="${description}"/><meta property="og:image" content="${escape(image)}"/><meta property="og:url" content="${escape(url)}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${title}"/><meta name="twitter:description" content="${description}"/><meta name="twitter:image" content="${escape(image)}"/></head>`,
    );
}
export default async function handler(req: Request, res: ServerResponse) {
  const slug = Array.isArray(req.query.slug) ? req.query.slug[0] || '' : req.query.slug || '';
  let post = snapshot.posts.find((p) => p.slug === slug || decodeURIComponent(p.slug) === slug);
  let notFound = false;
  if (process.env.BACKEND_URL) {
    try {
      const response = await fetch(
        `${process.env.BACKEND_URL.replace(/\/$/, '')}/api/posts/${encodeURIComponent(slug)}`,
        {
          signal: AbortSignal.timeout(8000),
          headers: process.env.API_PROXY_SECRET
            ? { 'X-TN-Proxy': process.env.API_PROXY_SECRET }
            : {},
        },
      );
      if (response.ok) post = (await response.json()) as typeof post;
      else if (response.status === 404) {
        post = undefined;
        notFound = true;
      }
    } catch {
      /* Keep the archived article available when the API is sleeping. */
    }
  }
  const html = await readFile(join(process.cwd(), 'frontend/dist/index.html'), 'utf8');
  const origin = (process.env.SITE_URL || 'https://thutanyana.org').replace(/\/$/, '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = notFound ? 404 : 200;
  res.end(post ? articleHead(html, post, origin) : html);
}
