import { Link } from 'react-router-dom';
import { Button, Container } from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import QueryStatsOutlined from '@mui/icons-material/QueryStatsOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined';
import { usePreferences } from '../theme/Preferences';
import { heroImage, workshopImage } from '../lib/content';
import { usePosts } from '../hooks/usePosts';
import { PostCard } from '../components/PostCard';
export function HomePage() {
  const { t } = usePreferences();
  const { posts } = usePosts();
  const services = [
    {
      title: t('training'),
      body: t('trainingBody'),
      path: '/research-training',
      icon: <SchoolOutlined />,
    },
    {
      title: t('researchTitle'),
      body: t('researchBody'),
      path: '/research-service',
      icon: <QueryStatsOutlined />,
    },
    {
      title: t('consultancy'),
      body: t('consultancyBody'),
      path: '/consultancy',
      icon: <ForumOutlined />,
    },
  ];
  return (
    <>
      <section className="hero">
        <Container maxWidth="lg">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="overline hero-eyebrow">
                <span />
                {t('heroLabel')}
              </span>
              <h1>{t('heroTitle')}</h1>
              <p>{t('heroBody')}</p>
              <div className="hero-actions">
                <Button component={Link} to="/services" variant="contained" color="secondary">
                  {t('exploreServices')}
                </Button>
                <Link to="/about-us">{t('discoverStory')}</Link>
              </div>
              <div className="hero-footnote">
                <span className="mini-line" />
                {t('enterprise')}
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-photo">
                <img
                  src={heroImage}
                  alt="Thuta Nyana research training participants in Myanmar"
                  width="900"
                  height="680"
                  fetchPriority="high"
                />
              </div>
              <div className="photo-note">
                <AutoStoriesOutlined />
                <div>
                  <strong>
                    Thuta <span>+ Nyana</span>
                  </strong>
                  <small>Knowledge & Intelligence</small>
                </div>
              </div>
              <div className="photo-caption">
                {t('established')}
                <span>THUTA NYANA CO., LTD.</span>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <section className="intro-section section">
        <Container maxWidth="lg">
          <div className="intro-grid" data-reveal>
            <div>
              <span className="overline">{t('introLabel')}</span>
              <h2>{t('introTitle')}</h2>
            </div>
            <div className="intro-body">
              <p>{t('introText')}</p>
              <p>{t('introMore')}</p>
              <Link to="/about-us" className="text-link">
                {t('aboutLink')}
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <section className="services-section section">
        <Container maxWidth="lg">
          <div className="section-heading">
            <span className="overline">{t('servicesLabel')}</span>
            <h2>{t('servicesTitle')}</h2>
            <p>{t('servicesBody')}</p>
          </div>
          <div className="services-grid">
            {services.map((service, i) => (
              <article
                className="service-card"
                key={service.path}
                data-reveal
                data-reveal-delay={i}
              >
                <div className={`service-icon service-icon-${i}`}>{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
                <Link className="text-link" to={service.path}>
                  {t('learnMore')}
                </Link>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <section className="section dream-section">
        <Container maxWidth="lg">
          <div className="dream-grid" data-reveal>
            <div className="dream-photo">
              <img
                src={workshopImage}
                loading="lazy"
                alt="Thuta Nyana workshop with local researchers"
                width="800"
                height="600"
              />
              <div className="dream-photo-accent" />
            </div>
            <div className="dream-copy">
              <span className="overline">{t('dreamLabel')}</span>
              <h2>{t('dreamTitle')}</h2>
              <p>{t('dreamBody')}</p>
              <blockquote>“{t('heroBody')}”</blockquote>
              <Button component={Link} to="/activity" variant="outlined">
                {t('pathLink')}
              </Button>
            </div>
          </div>
        </Container>
      </section>
      <section className="resources-section section">
        <Container maxWidth="lg">
          <div className="heading-row" data-reveal>
            <div>
              <span className="overline">{t('resourcesLabel')}</span>
              <h2>{t('resourcesTitle')}</h2>
              <p>{t('resourcesBody')}</p>
            </div>
            <Button component={Link} to="/resources" variant="outlined">
              {t('viewAll')}
            </Button>
          </div>
          <div className="posts-grid">
            {posts.slice(0, 3).map((post) => (
              <PostCard post={post} key={post.id} />
            ))}
          </div>
        </Container>
      </section>
      <section className="cta-section">
        <Container maxWidth="lg">
          <div>
            <span className="overline">THUTA NYANA</span>
            <h2>{t('ctaTitle')}</h2>
            <p>{t('ctaBody')}</p>
          </div>
          <Button component={Link} to="/contact-us" variant="contained" color="secondary">
            {t('contactAction')}
          </Button>
        </Container>
      </section>
    </>
  );
}
