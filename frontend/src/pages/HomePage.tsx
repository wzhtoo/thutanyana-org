import { useState } from 'react';
import { Button, Container, Dialog, DialogTitle, DialogContent, IconButton } from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import QueryStatsOutlined from '@mui/icons-material/QueryStatsOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined';
import { usePreferences } from '../theme/Preferences';
import { content, heroImage, workshopImage } from '../lib/content';
import { AboutSection } from '../components/AboutSection';
import { SectionLink } from '../components/SectionLink';
import { ContentBody } from '../components/ContentBody';
import { ResourcesPage } from './ResourcesPage';
import { ContactPage } from './ContactPage';
export function HomePage() {
  const { t } = usePreferences();
  const [service, setService] = useState<{ title: string; path: string } | null>(null);
  const servicePage = service
    ? content.pages.find((page) => page.slug === service.path.slice(1))
    : undefined;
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
      <section id="home" className="hero" aria-labelledby="hero-heading">
        <Container maxWidth="lg">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="overline hero-eyebrow">
                <span />
                {t('heroLabel')}
              </span>
              <h1 id="hero-heading">{t('heroTitle')}</h1>
              <p>{t('heroBody')}</p>
              <div className="hero-actions">
                <Button
                  component={SectionLink}
                  section="services"
                  variant="contained"
                  color="secondary"
                >
                  {t('exploreServices')}
                </Button>
                <SectionLink section="about">{t('discoverStory')}</SectionLink>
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
      <AboutSection />
      <section id="services" className="services-section section">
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
                <button
                  type="button"
                  className="service-detail-trigger text-link"
                  onClick={() => setService(service)}
                >
                  {t('learnMore')}
                </button>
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
              <Button component={SectionLink} section="services" variant="outlined">
                {t('pathLink')}
              </Button>
            </div>
          </div>
        </Container>
      </section>
      <ResourcesPage embedded />
      <section className="cta-section">
        <Container maxWidth="lg">
          <div>
            <span className="overline">THUTA NYANA</span>
            <h2>{t('ctaTitle')}</h2>
            <p>{t('ctaBody')}</p>
          </div>
          <Button component={SectionLink} section="contact" variant="contained" color="secondary">
            {t('contactAction')}
          </Button>
        </Container>
      </section>
      <ContactPage embedded />
      <Dialog
        open={Boolean(service)}
        onClose={() => setService(null)}
        fullWidth
        maxWidth="md"
        aria-labelledby="service-dialog-title"
        className="service-dialog"
      >
        <DialogTitle id="service-dialog-title">
          <span>{service?.title}</span>
          <IconButton aria-label={t('close')} onClick={() => setService(null)}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {servicePage && <ContentBody content={servicePage.content} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
