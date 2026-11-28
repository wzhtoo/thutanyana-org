import { LoadingState } from '../components/ui/LoadingState';
import { FormFeedback } from '../components/ui/FormFeedback';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Container,
  Drawer,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  TextField,
} from '@mui/material';
import MenuOutlined from '@mui/icons-material/MenuOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import MailOutline from '@mui/icons-material/MailOutline';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import { Brand } from '../components/Brand';
import { SiteControls } from '../components/Controls';
import { usePreferences } from '../theme/Preferences';
import { api, ApiError, apiPaths, errorMessage } from '../lib/api';
import type { Post, Message, Notification } from '../types';
import product from '../../../shared/config/product.json';
interface User {
  id: string;
  name: string;
  email: string;
}
const AdminContext = createContext({
  user: null as User | null,
  posts: [] as Post[],
  messages: [] as Message[],
  alerts: [] as Notification[],
  emailReady: false,
  error: '',
  loading: true,
  refresh: async () => {},
});
export const useAdmin = () => useContext(AdminContext);

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const { t } = usePreferences();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      onLogin(await api<User>(apiPaths.login, { method: 'POST', body: JSON.stringify(data) }));
    } catch (e) {
      setError(errorMessage(e, t('unavailable')));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <header>
        <Brand />
        <SiteControls />
      </header>
      <Container maxWidth="sm">
        <form className="login-form panel" onSubmit={(e) => void submit(e)}>
          <div className="login-mark">
            <ArticleOutlined />
          </div>
          <span className="overline">THUTA NYANA · {t('admin')}</span>
          <h1>{t('welcome')}</h1>
          <p>{t('loginIntro')}</p>
          <FormFeedback error={error} />
          <TextField
            type="email"
            name="email"
            label={t('email')}
            autoComplete="username"
            required
          />
          <TextField
            type={showPassword ? 'text' : 'password'}
            name="password"
            label={t('password')}
            autoComplete="current-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    type="button"
                    edge="end"
                    aria-label={t(showPassword ? 'hidePassword' : 'showPassword')}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            required
          />
          <Button variant="contained" type="submit" disabled={busy}>
            {busy ? t('loading') : t('signIn')}
          </Button>
          <Link to="/" className="text-link">
            {t('backHome')}
          </Link>
        </form>
      </Container>
      <footer lang="en">
        {product.legalName} · {product.tagline}
      </footer>
    </div>
  );
}
export function AdminLayout() {
  const { t } = usePreferences();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [alerts, setAlerts] = useState<Notification[]>([]);
  const [emailReady, setEmailReady] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    api<User>(apiPaths.me)
      .then(setUser)
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) setError(e.message);
      })
      .finally(() => setChecking(false));
  }, []);
  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const [p, m, n] = await Promise.all([
        api<Post[]>(apiPaths.adminPosts),
        api<{ messages: Message[]; emailReady: boolean }>(apiPaths.messages),
        api<Notification[]>(apiPaths.notifications),
      ]);
      setPosts(p);
      setMessages(m.messages);
      setEmailReady(m.emailReady);
      setAlerts(n);
      setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setUser(null);
      setError(errorMessage(e, t('unavailable')));
    } finally {
      setLoading(false);
    }
  }, [user, t]);
  useEffect(() => {
    if (!user) return;
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 30000);
    return () => window.clearInterval(timer);
  }, [user, refresh]);
  useEffect(() => {
    setDrawer(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  async function logout() {
    try {
      await api(apiPaths.logout, { method: 'POST' });
      setUser(null);
      navigate('/admin');
    } catch (e) {
      setError(errorMessage(e, t('unavailable')));
    }
  }
  if (checking) return <LoadingState />;
  if (!user) return <Login onLogin={setUser} />;
  const nav = [
    { path: '/admin', label: t('dashboard'), icon: <DashboardOutlined />, end: true },
    { path: '/admin/resources', label: t('posts'), icon: <ArticleOutlined />, end: false },
    { path: '/admin/inbox', label: t('inbox'), icon: <MailOutline />, end: false },
    {
      path: '/admin/notifications',
      label: t('notifications'),
      icon: <NotificationsNoneOutlined />,
      end: false,
    },
  ];
  const sidebar = (
    <>
      <div className="admin-sidebar-brand">
        <Brand />
        <IconButton
          className="drawer-close"
          onClick={() => setDrawer(false)}
          aria-label={t('close')}
        >
          <CloseOutlined />
        </IconButton>
      </div>
      <div className="workspace-label">{t('admin')}</div>
      <div className="sidebar-preferences">
        <SiteControls />
      </div>
      <nav>
        {nav.map((x) => (
          <NavLink key={x.path} to={x.path} end={x.end}>
            {x.icon}
            <span>{x.label}</span>
            {x.path === '/admin/inbox' && messages.some((m) => !m.readAt) && (
              <span className="nav-count">{messages.filter((m) => !m.readAt).length}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <Link to="/">
          <OpenInNewOutlined />
          {t('website')}
        </Link>
        <button onClick={() => void logout()}>
          <LogoutOutlined />
          {t('signOut')}
        </button>
        <div className="sidebar-user">
          <Avatar>{user.name.slice(0, 1)}</Avatar>
          <div>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
        </div>
      </div>
    </>
  );
  return (
    <AdminContext.Provider
      value={{ user, posts, messages, alerts, emailReady, error, loading, refresh }}
    >
      <div className="admin-shell">
        <aside className="admin-sidebar">{sidebar}</aside>
        <Drawer open={drawer} onClose={() => setDrawer(false)} anchor="left">
          <aside className="admin-mobile-sidebar">{sidebar}</aside>
        </Drawer>
        <div className="admin-main">
          <header className="admin-header">
            <div className="admin-header-left">
              <IconButton
                className="mobile-menu"
                aria-label={t('menu')}
                onClick={() => setDrawer(true)}
              >
                <MenuOutlined />
              </IconButton>
              <div className="admin-header-brand">
                <Brand />
              </div>
              <span className="admin-header-context">
                <span lang="en">{product.name}</span> <span className="header-divider">/</span>{' '}
                <strong>{t('admin')}</strong>
              </span>
            </div>
            <div className="admin-header-actions">
              <SiteControls />
              <IconButton
                aria-label={t('notifications')}
                onClick={(e) => setAnchor(e.currentTarget)}
              >
                <Badge badgeContent={alerts.filter((a) => !a.readAt).length} color="secondary">
                  <NotificationsNoneOutlined />
                </Badge>
              </IconButton>
              <Avatar
                className="header-avatar"
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  borderRadius: '11px',
                  fontSize: 15,
                  fontWeight: 750,
                }}
              >
                {user.name.slice(0, 1)}
              </Avatar>
            </div>
          </header>
          <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
            {alerts.slice(0, 4).map((n) => (
              <MenuItem
                key={n.id}
                onClick={() => {
                  setAnchor(null);
                  navigate(
                    n.messageId ? `/admin/inbox?message=${n.messageId}` : '/admin/notifications',
                  );
                }}
              >
                {n.title}
              </MenuItem>
            ))}
            {!alerts.length && <MenuItem disabled>{t('noNotifications')}</MenuItem>}
            <MenuItem
              onClick={() => {
                setAnchor(null);
                navigate('/admin/notifications');
              }}
            >
              {t('notifications')}
            </MenuItem>
          </Menu>
          <main className="admin-content">
            {error && (
              <Alert
                severity="error"
                action={<Button onClick={() => void refresh()}>{t('retry')}</Button>}
                sx={{ mb: 3 }}
              >
                {error}
              </Alert>
            )}
            <Outlet />
          </main>
          <footer className="admin-footer">
            <span lang="en">
              © {new Date().getFullYear()} {product.legalName}
            </span>
            <Link to="/">{t('website')}</Link>
          </footer>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
