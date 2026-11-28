import { contactInput, contactLimits } from '../../../shared/contracts/content';
import { FormFeedback } from '../components/ui/FormFeedback';
import { useState } from 'react';
import { Container, TextField, Button } from '@mui/material';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import CallOutlined from '@mui/icons-material/CallOutlined';
import MailOutline from '@mui/icons-material/MailOutline';
import { usePreferences } from '../theme/Preferences';
import { api, apiPaths, errorMessage } from '../lib/api';
export function ContactPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = usePreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError('');
    try {
      await api(apiPaths.contact, {
        method: 'POST',
        body: JSON.stringify(contactInput.parse(Object.fromEntries(data))),
      });
      setSent(true);
      form.reset();
    } catch (e) {
      setError(errorMessage(e, t('unavailable')));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {!embedded && (
        <div className="page-banner">
          <Container maxWidth="lg">
            <span className="overline">{t('contact')}</span>
            <h1>{t('contactIntro')}</h1>
            <p>{t('contactBody')}</p>
          </Container>
        </div>
      )}
      <section id={embedded ? 'contact' : undefined} className="section contact-section">
        <Container maxWidth="lg">
          {embedded && (
            <div className="section-heading" data-reveal>
              <span className="overline">{t('contact')}</span>
              <h2>{t('contactIntro')}</h2>
              <p>{t('contactBody')}</p>
            </div>
          )}
          <div className="contact-grid">
            <div className="contact-info">
              <div>
                <PlaceOutlined />
                <h2>{t('address')}</h2>
                <p>
                  THUTA NYANA CO., LTD.
                  <br />
                  56, 6th Flr (A), Oak Zanar 9th Street,
                  <br />
                  Tatalingyaik Quarter, North Okkalapa Tsp,
                  <br />
                  Yangon, Myanmar. Post Office: 11031
                </p>
              </div>
              <div>
                <CallOutlined />
                <h2>{t('phone')}</h2>
                <a href="tel:+959450064401">+959 450 064 401</a>
                <a href="tel:+959420024102">+959 420 024 102</a>
                <a href="tel:+959408280128">+959 408 280 128</a>
              </div>
              <div>
                <MailOutline />
                <h2>{t('directors')}</h2>
                <p>
                  Kyaw Lin
                  <br />
                  <a href="mailto:kyawlin@thutanyana.org">kyawlin@thutanyana.org</a>Myint Zaw
                  <br />
                  <a href="mailto:myintzaw@thutanyana.org">myintzaw@thutanyana.org</a>Win Thein
                  <br />
                  <a href="mailto:winthein@thutanyana.org">winthein@thutanyana.org</a>
                </p>
              </div>
            </div>
            <form className="contact-form panel" onSubmit={(e) => void submit(e)}>
              <h2>{t('message')}</h2>
              <FormFeedback error={error} success={sent ? t('sent') : undefined} />
              <div className="form-row">
                <TextField
                  label={t('name')}
                  name="name"
                  required
                  autoComplete="name"
                  inputProps={{
                    minLength: contactLimits.name.min,
                    maxLength: contactLimits.name.max,
                  }}
                />
                <TextField
                  label={t('email')}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  inputProps={{ maxLength: contactLimits.email.max }}
                />
              </div>
              <TextField
                label={t('subject')}
                name="subject"
                required
                inputProps={{
                  minLength: contactLimits.subject.min,
                  maxLength: contactLimits.subject.max,
                }}
              />
              <TextField
                label={t('message')}
                name="body"
                required
                multiline
                minRows={6}
                inputProps={{
                  minLength: contactLimits.body.min,
                  maxLength: contactLimits.body.max,
                }}
              />
              <div className="honeypot" aria-hidden="true">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <Button variant="contained" type="submit" disabled={busy}>
                {t(busy ? 'sending' : 'send')}
              </Button>
            </form>
          </div>
        </Container>
      </section>
    </>
  );
}
