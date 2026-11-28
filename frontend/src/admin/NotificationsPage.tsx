import { PageHeader } from '../components/ui/PageHeader';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Paper } from '@mui/material';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { api, notificationsReadPath, errorMessage } from '../lib/api';
import { dateLabel } from '../lib/content';
export function NotificationsPage() {
  const { t, locale } = usePreferences();
  const { alerts, refresh } = useAdmin();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function read() {
    setBusy(true);
    try {
      await api(notificationsReadPath, { method: 'PATCH' });
      await refresh();
    } catch (e) {
      setError(errorMessage(e, t('unavailable')));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow={<>THUTA NYANA</>}
        title={<>{t('notifications')}</>}
        description={<>{t('activityIntro')}</>}
        actions={
          <>
            <Button variant="outlined" disabled={busy} onClick={() => void read()}>
              {t('markRead')}
            </Button>
          </>
        }
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Paper variant="outlined" className="notification-list">
        {alerts.map((n) => (
          <Link to={n.messageId ? `/admin/inbox?message=${n.messageId}` : '/admin'} key={n.id}>
            <span className="notification-icon">
              <NotificationsNoneOutlined />
            </span>
            <div>
              <strong>{n.title}</strong>
              <small>{dateLabel(n.createdAt, locale)}</small>
            </div>
            {!n.readAt && <span className="unread-dot" />}
          </Link>
        ))}
        {!alerts.length && (
          <div className="empty-state">
            <NotificationsNoneOutlined />
            <p>{t('noNotifications')}</p>
          </div>
        )}
      </Paper>
    </>
  );
}
