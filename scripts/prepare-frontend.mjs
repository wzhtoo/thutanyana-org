import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const content = JSON.parse(await readFile(new URL('shared/content/wordpress.json', root), 'utf8'));
const config = JSON.parse(await readFile(new URL('vercel.json', root), 'utf8'));
const sections = {
  '/home': 'home',
  '/about-us': 'about',
  '/services': 'services',
  '/resources': 'resources',
  '/news': 'resources',
  '/contact-us': 'contact',
};
config.redirects = config.redirects.filter(
  (x) => !x.destination.startsWith('/resources/') && !(x.source in sections),
);
for (const [source, section] of Object.entries(sections))
  config.redirects.push({ source, destination: `/#${section}`, permanent: true });
for (const redirect of config.redirects)
  if (redirect.source === '/publications/') redirect.destination = '/#resources';
for (const p of content.posts)
  config.redirects.push({
    source: `/${decodeURIComponent(p.slug)}`,
    destination: `/resources/${p.slug}`,
    permanent: true,
  });
await writeFile(new URL('vercel.json', root), JSON.stringify(config, null, 2) + '\n');
const origin = (process.env.SITE_URL || 'https://thutanyana.org').replace(/\/$/, '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slugs = [
  '',
  'resources/library',
  'credentials',
  'activity',
  'training',
  'consultancy',
  'research-training',
  'research-service',
  'carrier-opportunities',
  'publications-of-thuta-nyana-team',
  'sharing-knowledge',
  ...content.posts.map((p) => `resources/${p.slug}`),
];
await writeFile(
  new URL('frontend/public/sitemap.xml', root),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${slugs.map((s) => `<url><loc>${escape(origin + '/' + s)}</loc></url>`).join('')}</urlset>\n`,
);
await writeFile(
  new URL('frontend/public/robots.txt', root),
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`,
);
console.log('Prepared WordPress redirects, sitemap and robots.txt.');
