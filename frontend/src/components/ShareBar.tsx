import { useState } from 'react';
import { IconButton, Tooltip, Snackbar, Button } from '@mui/material';
import Facebook from '@mui/icons-material/Facebook';
import LinkedIn from '@mui/icons-material/LinkedIn';
import WhatsApp from '@mui/icons-material/WhatsApp';
import Telegram from '@mui/icons-material/Telegram';
import LinkIcon from '@mui/icons-material/Link';
import ShareOutlined from '@mui/icons-material/ShareOutlined';
import { usePreferences } from '../theme/Preferences';
export function ShareBar({ title }: { title: string }) {
  const { t } = usePreferences();
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const url = window.location.href,
    u = encodeURIComponent(url),
    text = encodeURIComponent(title);
  const links = [
    {
      name: 'Facebook',
      url: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      icon: <Facebook />,
    },
    {
      name: 'LinkedIn',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      icon: <LinkedIn />,
    },
    {
      name: 'X / Twitter',
      url: `https://twitter.com/intent/tweet?url=${u}&text=${text}`,
      icon: <span className="x-icon">𝕏</span>,
    },
    {
      name: 'WhatsApp',
      url: `https://api.whatsapp.com/send?text=${text}%20${u}`,
      icon: <WhatsApp />,
    },
    { name: 'Telegram', url: `https://t.me/share/url?url=${u}&text=${text}`, icon: <Telegram /> },
  ];
  async function copy() {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const el = document.createElement('textarea');
        el.value = url;
        el.style.position = 'fixed';
        document.body.appendChild(el);
        el.select();
        const ok = document.execCommand('copy');
        el.remove();
        if (!ok) throw Error();
      }
      setCopied(true);
    } catch {
      setFallback(true);
    }
  }
  return (
    <div className="share-block">
      <span className="overline">{t('share')}</span>
      <div className="share-icons">
        {links.map((link) => (
          <Tooltip title={link.name} key={link.name}>
            <IconButton
              component="a"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('share')} — ${link.name}`}
            >
              {link.icon}
            </IconButton>
          </Tooltip>
        ))}
        <Tooltip title={t('copyLink')}>
          <IconButton onClick={() => void copy()} aria-label={t('copyLink')}>
            <LinkIcon />
          </IconButton>
        </Tooltip>
        {typeof navigator.share === 'function' && (
          <Button
            startIcon={<ShareOutlined />}
            onClick={() => void navigator.share({ title, url }).catch(() => {})}
          >
            {t('share')}
          </Button>
        )}
      </div>
      {fallback && (
        <input aria-label={t('copyLink')} value={url} readOnly onFocus={(e) => e.target.select()} />
      )}
      <Snackbar
        open={copied}
        autoHideDuration={3000}
        onClose={() => setCopied(false)}
        message={t('copied')}
      />
    </div>
  );
}
