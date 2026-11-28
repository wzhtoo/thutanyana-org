import { Link } from 'react-router-dom';
import { Chip } from '@mui/material';
import { usePreferences } from '../theme/Preferences';
import { localizedPost, dateLabel, workshopImage } from '../lib/content';
import type { Post } from '../types';
export function PostCard({ post }: { post: Post }) {
  const { t, locale } = usePreferences();
  const row = localizedPost(post, locale);
  return (
    <article className="post-card" data-reveal>
      <Link
        to={`/resources/${row.slug}`}
        className="post-image-link"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img src={row.coverImage || workshopImage} alt="" loading="lazy" width="600" height="400" />
      </Link>
      <div className="post-card-body">
        <div className="post-meta">
          <Chip label={row.category} size="small" />
          <time dateTime={row.publishedAt || ''}>{dateLabel(row.publishedAt, locale)}</time>
        </div>
        <h3 lang={row.locale}>
          <Link to={`/resources/${row.slug}`}>{row.title}</Link>
        </h3>
        <p lang={row.locale}>{row.excerpt}</p>
        <Link className="text-link" to={`/resources/${row.slug}`}>
          {t('readArticle')}
        </Link>
      </div>
    </article>
  );
}
