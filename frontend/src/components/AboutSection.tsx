import { Container } from '@mui/material';
import { usePreferences } from '../theme/Preferences';
import { directors, consultancyTeam, companyStory } from '../lib/team';
import { ContentBody } from './ContentBody';

export function AboutSection() {
  const { t } = usePreferences();
  return (
    <section id="about" className="section about-section" aria-labelledby="about-heading">
      <Container maxWidth="lg">
        <div className="about-intro" data-reveal>
          <div>
            <span className="overline">{t('introLabel')}</span>
            <h2 id="about-heading">{t('introTitle')}</h2>
          </div>
          <div>
            <p>{t('introText')}</p>
            <p>{t('introMore')}</p>
          </div>
        </div>
        {companyStory && (
          <details className="company-story">
            <summary>{t('discoverStory')}</summary>
            <div lang="en">
              <ContentBody content={companyStory} />
            </div>
          </details>
        )}
        <div className="team-heading" data-reveal>
          <span className="overline">{t('teamLabel')}</span>
          <h2>{t('teamTitle')}</h2>
          <p>{t('teamIntro')}</p>
        </div>
        <div className="director-list">
          {directors.map((director) => (
            <article className="director-profile" key={director.name} data-reveal>
              <div className="director-portrait">
                <div className="portrait-frame">
                  <img
                    src={director.photo}
                    alt={director.name}
                    width="600"
                    height="760"
                    loading="lazy"
                  />
                </div>
                <span className="portrait-caption">THUTA NYANA</span>
              </div>
              <div className="director-biography">
                <span className="director-role">{t('researchDirector')}</span>
                <h3 lang="en">{director.name}</h3>
                <div lang="en">
                  <ContentBody content={director.biography} />
                </div>
              </div>
            </article>
          ))}
        </div>
        {consultancyTeam && (
          <div className="consultancy-team" data-reveal>
            <div>
              <span className="overline">{t('consultancy')}</span>
              <h3>{t('consultancyTeam')}</h3>
            </div>
            <ContentBody content={consultancyTeam} />
          </div>
        )}
      </Container>
    </section>
  );
}
