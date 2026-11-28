import { PageHeader } from '../components/ui/PageHeader';
import { Link } from 'react-router-dom';
import { Button, Paper } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import MarkEmailUnreadOutlined from '@mui/icons-material/MarkEmailUnreadOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { ResourceTable } from './components/ResourceTable';
export function DashboardPage() {
  const { t } = usePreferences();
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
      <PageHeader
        eyebrow={<>{t('dashboard')}</>}
        title={
          <>
            {t('welcome')}, {user?.name}.
          </>
        }
        description={<>{t('overviewIntro')}</>}
        actions={
          <>
            <Button
              component={Link}
              to="/admin/resources/new"
              variant="contained"
              startIcon={<AddOutlined />}
            >
              {t('newPost')}
            </Button>
          </>
        }
      />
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
          <ResourceTable posts={posts.slice(0, 4)} compact />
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
