import { PageHeader } from '../components/ui/PageHeader';
import { FormFeedback } from '../components/ui/FormFeedback';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Avatar, Button, Chip, Paper, TextField } from '@mui/material';
import SendOutlined from '@mui/icons-material/SendOutlined';
import MailOutline from '@mui/icons-material/MailOutline';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { dateLabel } from '../lib/content';
import { api, messagePath, errorMessage } from '../lib/api';
function requestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 15) | 64;
  b[8] = (b[8]! & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
export function InboxPage() {
  const { t, locale } = usePreferences();
  const { messages, refresh, emailReady } = useAdmin();
  const [params, setParams] = useSearchParams();
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const selected = messages.find((m) => m.id === params.get('message')) || messages[0];
  useEffect(() => {
    setReply('');
    setError('');
    setSent(false);
    if (selected && !selected.readAt)
      api(messagePath(selected.id, 'read'), { method: 'PATCH' })
        .then(refresh)
        .catch(() => {});
  }, [selected?.id]);
  async function send() {
    if (!selected) return;
    setBusy(true);
    setError('');
    setSent(false);
    try {
      await api(messagePath(selected.id, 'reply'), {
        method: 'POST',
        body: JSON.stringify({ body: reply, requestId: requestId() }),
      });
      setReply('');
      setSent(true);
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
        eyebrow={<>{t('connect')}</>}
        title={<>{t('inbox')}</>}
        description={<>{t('activityIntro')}</>}
        actions={
          <>
            <Chip
              label={`${messages.filter((m) => !m.readAt).length} ${t('unread')}`}
              color="primary"
            />
          </>
        }
      />
      {!messages.length ? (
        <Paper className="empty-state" variant="outlined">
          <MailOutline />
          <p>{t('noMessages')}</p>
        </Paper>
      ) : (
        <Paper variant="outlined" className="inbox-grid">
          <div className="inbox-list">
            {messages.map((m) => (
              <button
                key={m.id}
                className={selected?.id === m.id ? 'selected' : ''}
                onClick={() => setParams({ message: m.id })}
              >
                <Avatar>{m.name[0]}</Avatar>
                <span>
                  <strong>
                    {m.name}
                    {!m.readAt && <i className="unread-dot" />}
                  </strong>
                  <b>{m.subject}</b>
                  <small>{dateLabel(m.createdAt, locale)}</small>
                </span>
              </button>
            ))}
          </div>
          {selected && (
            <div className="message-detail">
              <div className="message-heading">
                <h2>{selected.subject}</h2>
                <strong>{selected.name}</strong>
                <a href={`mailto:${selected.email}`}>{selected.email}</a>
                <time>{dateLabel(selected.createdAt, locale)}</time>
              </div>
              <p className="message-body">{selected.body}</p>
              <div className="message-replies">
                {selected.replies.map((r) => (
                  <div className="reply-bubble" key={r.id}>
                    <div>
                      <strong>Thuta Nyana</strong>
                      <Chip size="small" label={r.status} />
                    </div>
                    <p>{r.body}</p>
                    <small>{dateLabel(r.createdAt, locale)}</small>
                  </div>
                ))}
              </div>
              <div className="reply-composer">
                <h3>{t('reply')}</h3>
                {!emailReady && <Alert severity="info">{t('smtpDisabled')}</Alert>}
                <FormFeedback error={error} success={sent ? t('replySent') : undefined} />
                <TextField
                  multiline
                  minRows={5}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  label={t('replyPlaceholder')}
                  inputProps={{ maxLength: 20000 }}
                  disabled={!emailReady || busy}
                />
                <Button
                  startIcon={<SendOutlined />}
                  disabled={!emailReady || reply.trim().length < 2 || busy}
                  variant="contained"
                  onClick={() => void send()}
                >
                  {t(busy ? 'sending' : 'sendReply')}
                </Button>
              </div>
            </div>
          )}
        </Paper>
      )}
    </>
  );
}
