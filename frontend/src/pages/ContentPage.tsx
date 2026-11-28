import { Link, Navigate, useParams, useLocation } from 'react-router-dom';
import { Container, Button, Alert } from '@mui/material';
import { usePreferences } from '../theme/Preferences';
import { content } from '../lib/content';
import { ContentBody } from '../components/ContentBody';
import type { TranslationKey } from '../i18n/translations';
const titles: Record<string, TranslationKey> = {
  'about-us': 'about',
  services: 'services',
  'our-services': 'services',
  credentials: 'credentials',
  'research-training': 'training',
  'research-service': 'consultancy',
  consultancy: 'consultancy',
  activity: 'activity',
  training: 'training',
  'services-2': 'services',
  publications: 'resources',
  'publications-of-thuta-nyana-team': 'publications',
  'sharing-knowledge': 'knowledge',
  'carrier-opportunities': 'careers',
};
export function ContentPage() {
  const { slug = '' } = useParams();
  const path = useLocation().pathname;
  const pageSlug = slug || path.split('/')[1] || '';
  const { t, locale } = usePreferences();
  const page = content.pages.find(
    (p) => p.slug === (pageSlug === 'services' ? 'our-services' : pageSlug),
  );
  const originalPost = content.posts.find(
    (p) => p.slug === pageSlug || decodeURIComponent(p.slug) === pageSlug,
  );
  if (originalPost) return <Navigate to={`/resources/${originalPost.slug}`} replace />;
  if (!page)
    return (
      <Container className="empty-state">
        <h1>{t('notFound')}</h1>
        <Button component={Link} to="/">
          {t('backHome')}
        </Button>
      </Container>
    );
  const story =
    pageSlug === 'about-us'
      ? content.pages.find((p) => p.slug === 'home')?.content.split('<h2>About Us</h2>')[0] || ''
      : '';
  return (
    <>
      <div className="page-banner">
        <Container maxWidth="lg">
          <span className="overline">THUTA NYANA</span>
          <h1>{titles[pageSlug] ? t(titles[pageSlug]!) : page.title}</h1>
          <p>{t('tagline')}</p>
        </Container>
      </div>
      <Container maxWidth="md" className="content-page">
        {locale !== 'en' && (
          <Alert severity="info" sx={{ mb: 4 }}>
            {t('sourceNotice')}
          </Alert>
        )}
        <div lang="en">
          {story && <ContentBody content={story} />}
          <ContentBody content={page.content} />
        </div>
        {pageSlug === 'activity' && (
          <div className="inline-links">
            <Button component={Link} to="/training" variant="outlined">
              {t('training')}
            </Button>
            <Button component={Link} to="/services-2" variant="outlined">
              {t('services')}
            </Button>
            <Button component={Link} to="/consultancy" variant="outlined">
              {t('consultancy')}
            </Button>
          </div>
        )}
        <div className="page-contact">
          <h2>{t('ctaTitle')}</h2>
          <Button component={Link} to="/contact-us" variant="contained">
            {t('contactAction')}
          </Button>
        </div>
      </Container>
    </>
  );
}
