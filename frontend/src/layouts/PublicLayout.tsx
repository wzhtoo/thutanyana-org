import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Container, Drawer, IconButton, Divider } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import Facebook from '@mui/icons-material/Facebook';
import { Brand } from '../components/Brand';
import { SiteControls } from '../components/Controls';
import { useSectionNavigation } from '../hooks/useSectionNavigation';
import { SiteNavigation, NavigationLink } from '../components/SiteNavigation';
import { navigationItems } from '../config/navigation';
import { usePreferences } from '../theme/Preferences';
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
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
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
        <Container maxWidth="xl" className="header-inner">
          <IconButton className="mobile-menu" aria-label={t('menu')} onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Brand />
          <SiteNavigation active={active} />
          <SiteControls account />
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
          <SiteNavigation active={active} mobile onNavigate={() => setOpen(false)} />
          <div className="drawer-controls">
            <SiteControls account />
          </div>
        </div>
      </Drawer>
      <main id="main-content" tabIndex={-1}>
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
              {navigationItems(['about', 'training', 'credentials', 'careers']).map((item) => (
                <NavigationLink item={item} key={item.id}>
                  {t(item.label)}
                </NavigationLink>
              ))}
            </div>
            <div>
              <h3>{t('resources')}</h3>
              {navigationItems(['resources', 'publications', 'knowledge', 'news']).map((item) => (
                <NavigationLink item={item} key={item.id}>
                  {t(item.label)}
                </NavigationLink>
              ))}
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
