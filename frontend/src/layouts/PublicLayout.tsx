import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import Facebook from '@mui/icons-material/Facebook';
import { Brand } from '../components/Brand';
import { PreferenceControls } from '../components/Controls';
import { SectionLink } from '../components/SectionLink';
import { useSectionNavigation } from '../hooks/useSectionNavigation';
import type { SectionId } from '../lib/sections';
import { usePreferences } from '../theme/Preferences';
import type { TranslationKey } from '../i18n/translations';
const navigation: { key: TranslationKey; section: SectionId }[] = [
  { key: 'home', section: 'home' },
  { key: 'about', section: 'about' },
  { key: 'services', section: 'services' },
  { key: 'resources', section: 'resources' },
  { key: 'contact', section: 'contact' },
];
export function PublicLayout() {
  const { t } = usePreferences();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const active = useSectionNavigation();
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);
  return (
    <div className="public-site">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="utility-bar">
        <Container maxWidth="lg">
          <span>{t('tagline')}</span>
          <span className="utility-location">
            <PlaceOutlined sx={{ fontSize: 15, mr: 0.6 }} />
            {t('location')}
          </span>
        </Container>
      </div>
      <header className="site-header">
        <Container maxWidth="lg" className="header-inner">
          <IconButton className="mobile-menu" aria-label={t('menu')} onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <SectionLink
                section={item.section}
                key={item.key}
                className={location.pathname === '/' && active === item.section ? 'active' : ''}
                aria-current={
                  location.pathname === '/' && active === item.section ? 'location' : undefined
                }
              >
                {t(item.key)}
              </SectionLink>
            ))}
          </nav>
          <PreferenceControls />
        </Container>
      </header>
      <Drawer anchor="left" open={open} onClose={() => setOpen(false)}>
        <div className="mobile-drawer">
          <div className="drawer-heading">
            <Brand />
            <IconButton aria-label={t('close')} onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </div>
          <Divider />
          <List>
            {navigation.map((item) => (
              <ListItemButton
                component={SectionLink}
                section={item.section}
                key={item.key}
                selected={location.pathname === '/' && active === item.section}
                onClick={() => setOpen(false)}
              >
                <ListItemText primary={t(item.key)} />
              </ListItemButton>
            ))}
            <Divider sx={{ my: 1 }} />
            {[
              { key: 'news' as TranslationKey, path: '/news' },
              { key: 'activity' as TranslationKey, path: '/activity' },
              { key: 'careers' as TranslationKey, path: '/carrier-opportunities' },
            ].map((item) => (
              <ListItemButton
                component={Link}
                to={item.path}
                key={item.key}
                selected={location.pathname === item.path}
              >
                <ListItemText primary={t(item.key)} />
              </ListItemButton>
            ))}
          </List>
          <div className="drawer-controls">
            <PreferenceControls />
          </div>
        </div>
      </Drawer>
      <main id="main-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <Container maxWidth="lg">
          <div className="footer-grid">
            <div className="footer-brand">
              <Brand />
              <p>{t('footerText')}</p>
              <IconButton
                component="a"
                href="https://www.facebook.com/thutanyana.org"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Thuta Nyana on Facebook"
              >
                <Facebook />
              </IconButton>
            </div>
            <div>
              <h3>{t('quickLinks')}</h3>
              <SectionLink section="about">{t('about')}</SectionLink>
              {[
                { key: 'training', path: '/research-training' },
                { key: 'credentials', path: '/credentials' },
                { key: 'careers', path: '/carrier-opportunities' },
              ].map((x) => (
                <Link to={x.path} key={x.key}>
                  {t(x.key as TranslationKey)}
                </Link>
              ))}
            </div>
            <div>
              <h3>{t('resources')}</h3>
              <SectionLink section="resources">{t('resources')}</SectionLink>
              <Link to="/publications-of-thuta-nyana-team">{t('publications')}</Link>
              <Link to="/sharing-knowledge">{t('knowledge')}</Link>
              <Link to="/news">{t('news')}</Link>
            </div>
            <div>
              <h3>{t('connect')}</h3>
              <p>
                56, 6th Flr (A), Oak Zanar 9th Street,
                <br />
                North Okkalapa, Yangon, Myanmar 11031
              </p>
              <a href="mailto:kyawlin@thutanyana.org">kyawlin@thutanyana.org</a>
              <a href="tel:+959450064401">+95 9 450 064 401</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {t('rights')}
            </span>
            <Link to="/admin">{t('admin')}</Link>
          </div>
        </Container>
      </footer>
    </div>
  );
}
