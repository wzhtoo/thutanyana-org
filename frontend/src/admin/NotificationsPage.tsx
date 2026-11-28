import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Paper } from '@mui/material';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { api } from '../lib/api';
import { dateLabel } from '../lib/content';
export function NotificationsPage() {
  const { t, locale } = usePreferences();
  const { alerts, refresh } = useAdmin();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function read() {
    setBusy(true);
    try {
      await api('/admin/notifications/read', { method: 'PATCH' });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('unavailable'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="overline">THUTA NYANA</span>
          <h1>{t('notifications')}</h1>
          <p>{t('activityIntro')}</p>
        </div>
        <Button variant="outlined" disabled={busy} onClick={() => void read()}>
          {t('markRead')}
        </Button>
      </div>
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
