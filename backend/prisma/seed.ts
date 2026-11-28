import 'dotenv/config';
import { createDb } from '../src/lib/db.js';
import content from '../../shared/content/wordpress.json' with { type: 'json' };
const db = createDb();
try {
  for (const row of content.pages)
    await db.page.upsert({
      where: { wordpressId: row.id },
      update: {},
      create: {
        wordpressId: row.id,
        slug: row.slug,
        title: row.title,
        content: row.content,
        sourceUrl: row.sourceUrl,
      },
    });
  for (const row of content.posts)
    await db.post.upsert({
      where: { wordpressId: row.id },
      update: {},
      create: {
        wordpressId: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        content: row.content,
        format: 'html',
        coverImage: row.coverImage,
        category: row.category,
        locale: row.locale,
        status: 'PUBLISHED',
        publishedAt: new Date(row.publishedAt),
        sourceUrl: row.sourceUrl,
      },
    });
  console.log(
    `Imported ${content.pages.length} pages and ${content.posts.length} posts. Existing records were preserved.`,
  );
} finally {
  await db.$disconnect();
}
