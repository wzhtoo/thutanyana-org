import { useId, useState } from 'react';
import { Button, IconButton, MenuItem, ListItemText } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import { DropdownMenu } from './ui/DropdownMenu';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { usePreferences } from '../theme/Preferences';
import { locales } from '../../../shared/contracts/content';
import { localeNames } from '../i18n/translations';
export function ThemeSwitcher() {
  const { mode, toggleTheme, t } = usePreferences();
  const label = t(mode === 'light' ? 'useDarkTheme' : 'useLightTheme');
  return (
    <IconButton
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={mode === 'dark'}
    >
      {mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}
    </IconButton>
  );
}

export function SiteControls() {
  return (
    <div className="site-controls">
      <ThemeSwitcher />
      <LanguageSwitcher />
    </div>
  );
}

export function LanguageSwitcher() {
  const { locale, setLocale, t } = usePreferences();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const codes = { en: 'EN', my: 'MY', zh: '中文' };
  return (
    <div className="preference-controls">
      <Button
        className="language-trigger"
        id={`${id}-trigger`}
        aria-label={`${t('language')}: ${localeNames[locale]}`}
        aria-controls={anchor ? `${id}-menu` : undefined}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setAnchor(event.currentTarget);
          }
        }}
        startIcon={<LanguageOutlined />}
        endIcon={
          <ExpandMoreRounded className={anchor ? 'language-chevron is-open' : 'language-chevron'} />
        }
      >
        {codes[locale]}
      </Button>
      <DropdownMenu
        id={`${id}-menu`}
        anchorEl={anchor}
        labelledBy={`${id}-trigger`}
        onClose={() => setAnchor(null)}
        align="end"
        className="language-menu"
      >
        {locales.map((value) => (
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
      </DropdownMenu>
    </div>
  );
}
