import { LoadingState } from '../components/ui/LoadingState';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Container, TextField, InputAdornment, Chip, Button, Alert } from '@mui/material';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { useEffect, useState } from 'react';
import { usePreferences } from '../theme/Preferences';
import { usePosts } from '../hooks/usePosts';
import { PostCard } from '../components/PostCard';
import { ContentBody } from '../components/ContentBody';
import { ShareBar } from '../components/ShareBar';
import { localizedPost, dateLabel } from '../lib/content';
import product from '../../../shared/config/product.json';
import { SectionLink } from '../components/SectionLink';
export function ResourcesPage({ embedded = false }: { embedded?: boolean }) {
  const { t, locale } = usePreferences();
  const { posts } = usePosts();
  const [params, setParams] = useSearchParams();
  const [localSearch, setLocalSearch] = useState('');
  const [localCategory, setLocalCategory] = useState('');
  const search = embedded ? localSearch : params.get('q') || '';
  const category = embedded ? localCategory : params.get('category') || '';
  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const filtered = posts
    .map((p) => localizedPost(p, locale))
    .filter(
      (p) =>
        (!category || p.category === category) &&
        `${p.title} ${p.excerpt} ${p.tags?.join(' ') || ''}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    );
  function filter(key: string, value: string) {
    if (embedded) {
      if (key === 'q') setLocalSearch(value);
      else setLocalCategory(value);
      return;
    }
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  return (
    <>
      {!embedded && (
        <div className="page-banner">
          <Container maxWidth="lg">
            <span className="overline">{t('resourcesLabel')}</span>
            <h1>{t('resourcesTitle')}</h1>
            <p>{t('resourcesBody')}</p>
          </Container>
        </div>
      )}
      <section id={embedded ? 'resources' : undefined} className="section resources-section">
        <Container maxWidth="lg">
          {embedded && (
            <div className="section-heading" data-reveal>
              <span className="overline">{t('resourcesLabel')}</span>
              <h2>{t('resourcesTitle')}</h2>
              <p>{t('resourcesBody')}</p>
            </div>
          )}
          <div className="resource-toolbar">
            <div className="category-filters">
              <Chip
                clickable
                label={t('all')}
                onClick={() => filter('category', '')}
                color={!category ? 'primary' : 'default'}
              />
              {categories.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  clickable
                  onClick={() => filter('category', c)}
                  color={category === c ? 'primary' : 'default'}
                />
              ))}
            </div>
            <TextField
              size="small"
              placeholder={t('search')}
              value={search}
              onChange={(e) => filter('q', e.target.value)}
              inputProps={{ 'aria-label': t('search') }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined />
                  </InputAdornment>
                ),
              }}
            />
          </div>
          {filtered.length ? (
            <div className="posts-grid">
              {filtered.map((post) => (
                <PostCard post={post} key={post.id} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>{t('noResults')}</h2>
              <Button
                onClick={() => {
                  if (embedded) {
                    setLocalSearch('');
                    setLocalCategory('');
                  } else setParams({});
                }}
              >
                {t('reset')}
              </Button>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
export function ArticlePage() {
  const { slug = '' } = useParams();
  const { t, locale } = usePreferences();
  const { posts, loading } = usePosts();
  const source = posts.find((p) => p.slug === slug || decodeURIComponent(p.slug) === slug);
  const post = source ? localizedPost(source, locale) : undefined;
  useEffect(() => {
    if (post) document.title = `${post.title} | Thuta Nyana`;
    return () => {
      document.title = 'Thuta Nyana | Research & Consultancy Services';
    };
  }, [post?.title]);
  if (!post)
    return (
      <Container className="empty-state">
        {loading ? (
          <LoadingState />
        ) : (
          <>
            <h1>{t('notFound')}</h1>
            <Button component={SectionLink} section="resources">
              {t('backResources')}
            </Button>
          </>
        )}
      </Container>
    );
  const related = posts.filter((p) => p.id !== post.id).slice(0, 3);
  return (
    <>
      <article>
        <div className="article-heading">
          <Container maxWidth="md">
            <SectionLink section="resources" className="text-link breadcrumb">
              {t('backResources')}
            </SectionLink>
            <div className="post-meta">
              <Chip size="small" label={post.category} />
              <span>
                {Math.max(1, Math.ceil(post.content.replace(/<[^>]*>/g, '').length / 1000))}{' '}
                {t('readingTime')}
              </span>
            </div>
            <h1 lang={post.locale}>{post.title}</h1>
            {post.excerpt && (
              <p className="article-intro" lang={post.locale}>
                {post.excerpt}
              </p>
            )}
            <div className="article-byline">
              <img src={product.logo} alt="" width="44" height="44" />
              <div>
                <strong lang="en">{product.name}</strong>
                <span>
                  {t('publishedLabel')} {dateLabel(post.publishedAt, locale)}
                </span>
              </div>
            </div>
          </Container>
        </div>
        {post.coverImage && (
          <Container maxWidth="lg">
            <img className="article-cover" src={post.coverImage} alt={post.title} />
          </Container>
        )}
        <Container maxWidth="md" className="article-content">
          {post.locale !== locale && (
            <Alert severity="info" sx={{ mb: 4 }}>
              {t('sourceNotice')}
            </Alert>
          )}
          <div lang={post.locale}>
            <ContentBody content={post.content} format={post.format} />
          </div>
          {post.tags?.length ? (
            <div className="article-tags">
              {post.tags.map((tag) => (
                <Chip key={tag} label={tag} />
              ))}
            </div>
          ) : null}
          <ShareBar title={post.title} />
        </Container>
      </article>
      <section className="section related-section">
        <Container maxWidth="lg">
          <h2>{t('related')}</h2>
          <div className="posts-grid">
            {related.map((p) => (
              <PostCard post={p} key={p.id} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
