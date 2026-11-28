import { Link } from 'react-router-dom';
import { Button, Chip, Paper } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import MarkEmailUnreadOutlined from '@mui/icons-material/MarkEmailUnreadOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { dateLabel } from '../lib/content';
export function DashboardPage() {
  const { t, locale } = usePreferences();
  const { user, posts, messages } = useAdmin();
  const metrics = [
    {
      label: t('totalPosts'),
      value: posts.filter((p) => p.status === 'PUBLISHED').length,
      icon: <ArticleOutlined />,
      className: 'blue',
    },
    {
      label: t('draftPosts'),
      value: posts.filter((p) => p.status === 'DRAFT').length,
      icon: <EditNoteOutlined />,
      className: 'orange',
    },
    {
      label: t('unread'),
      value: messages.filter((m) => !m.readAt).length,
      icon: <MarkEmailUnreadOutlined />,
      className: 'teal',
    },
  ];
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="overline">{t('dashboard')}</span>
          <h1>
            {t('welcome')}, {user?.name}.
          </h1>
          <p>{t('overviewIntro')}</p>
        </div>
        <Button
          component={Link}
          to="/admin/resources/new"
          variant="contained"
          startIcon={<AddOutlined />}
        >
          {t('newPost')}
        </Button>
      </div>
      <div className="metrics-grid">
        {metrics.map((m, i) => (
          <Paper
            variant="outlined"
            className="metric-card"
            key={m.label}
            data-reveal
            data-reveal-delay={i}
          >
            <span className={`metric-icon ${m.className}`}>{m.icon}</span>
            <div>
              <p>{m.label}</p>
              <strong>{m.value}</strong>
            </div>
          </Paper>
        ))}
      </div>
      <section className="admin-welcome" data-reveal>
        <div>
          <span className="overline">{t('resourcesLabel')}</span>
          <h2>{t('resourcesTitle')}</h2>
          <p>{t('resourcesBody')}</p>
          <Button component={Link} to="/admin/resources" variant="contained">
            {t('manage')}
          </Button>
        </div>
        <ArticleOutlined />
      </section>
      <div className="admin-overview-grid">
        <Paper variant="outlined" className="dashboard-panel" data-reveal>
          <div className="panel-heading">
            <h2>{t('recent')}</h2>
            <Link to="/admin/resources">{t('viewAll')}</Link>
          </div>
          {posts.slice(0, 4).map((p) => (
            <Link className="recent-post" to={`/admin/resources/${p.id}`} key={p.id}>
              <div>
                <strong>{p.title}</strong>
                <small>{dateLabel(p.updatedAt || p.publishedAt, locale)}</small>
              </div>
              <Chip
                size="small"
                label={t(
                  p.status === 'PUBLISHED'
                    ? 'published'
                    : p.status === 'ARCHIVED'
                      ? 'archived'
                      : 'draft',
                )}
                color={p.status === 'PUBLISHED' ? 'primary' : 'default'}
              />
            </Link>
          ))}
          {!posts.length && <p className="empty-message">{t('noPosts')}</p>}
        </Paper>
        <Paper variant="outlined" className="dashboard-panel" data-reveal data-reveal-delay="1">
          <div className="panel-heading">
            <h2>{t('inbox')}</h2>
            <Link to="/admin/inbox">{t('viewAll')}</Link>
          </div>
          {messages.slice(0, 3).map((m) => (
            <Link className="recent-post" to={`/admin/inbox?message=${m.id}`} key={m.id}>
              <div>
                <strong>{m.name}</strong>
                <small>{m.subject}</small>
              </div>
              {!m.readAt && <span className="unread-dot" />}
            </Link>
          ))}
          {!messages.length && (
            <div className="empty-message">
              <MarkEmailUnreadOutlined />
              <p>{t('noMessages')}</p>
            </div>
          )}
        </Paper>
      </div>
    </>
  );
}
