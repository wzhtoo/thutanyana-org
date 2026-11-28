import { useId, useState } from 'react';
import { IconButton, Tooltip, Button, Menu, MenuItem, ListItemText } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { usePreferences } from '../theme/Preferences';
import type { Locale } from '../types';
import { localeNames } from '../i18n/translations';
export function PreferenceControls() {
  const { locale, setLocale, dark, toggleTheme, t } = usePreferences();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const codes = { en: 'EN', my: 'MY', zh: '中文' };
  return (
    <div className="preference-controls">
      <Tooltip title={t(dark ? 'light' : 'dark')}>
        <IconButton aria-label={t(dark ? 'light' : 'dark')} onClick={toggleTheme} color="inherit">
          {dark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
        </IconButton>
      </Tooltip>
      <Button
        className="language-trigger"
        id={`${id}-trigger`}
        aria-label={`${t('language')}: ${localeNames[locale]}`}
        aria-controls={anchor ? `${id}-menu` : undefined}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        startIcon={<LanguageOutlined />}
        endIcon={
          <ExpandMoreRounded className={anchor ? 'language-chevron is-open' : 'language-chevron'} />
        }
      >
        {codes[locale]}
      </Button>
      <Menu
        id={`${id}-menu`}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ className: 'language-menu' }}
        MenuListProps={{ 'aria-labelledby': `${id}-trigger` }}
      >
        {(['en', 'my', 'zh'] as Locale[]).map((value) => (
          <MenuItem
            className="language-option"
            key={value}
            role="menuitemradio"
            aria-checked={locale === value}
            selected={locale === value}
            onClick={() => {
              setLocale(value);
              setAnchor(null);
            }}
          >
            <span className="language-code">{value.toUpperCase()}</span>
            <ListItemText primary={localeNames[value]} primaryTypographyProps={{ lang: value }} />
            {locale === value && <CheckRounded className="language-check" />}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
