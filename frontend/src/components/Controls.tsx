import { useId, useState } from 'react';
import { Button, IconButton, MenuItem, ListItemText } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined';
import { DropdownMenu } from './ui/DropdownMenu';
import { AccountMenu } from './AccountMenu';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { usePreferences } from '../theme/Preferences';
import { locales } from '../../../shared/contracts/content';
import { localeNames } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';
import { themeModes } from '../theme/appearance';
import type { ThemeMode } from '../theme/appearance';

const themeLabels: Record<ThemeMode, TranslationKey> = {
  light: 'themeLight',
  warm: 'themeWarm',
  dark: 'themeDark',
};
const themeIcons = { light: LightModeOutlined, warm: WbSunnyOutlined, dark: DarkModeOutlined };

export function ThemeSwitcher() {
  const { mode, setThemeMode, t } = usePreferences();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const label = `${t('appearance')}: ${t(themeLabels[mode])}`;
  const CurrentIcon = themeIcons[mode];
  return (
    <>
      <IconButton
        className="theme-toggle"
        type="button"
        id={`${id}-trigger`}
        onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setAnchor(event.currentTarget);
          }
        }}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? `${id}-menu` : undefined}
      >
        <CurrentIcon />
      </IconButton>
      <DropdownMenu
        id={`${id}-menu`}
        anchorEl={anchor}
        labelledBy={`${id}-trigger`}
        onClose={() => setAnchor(null)}
        align="end"
        className="theme-menu"
      >
        {themeModes.map((choice) => {
          const Icon = themeIcons[choice];
          return (
            <MenuItem
              key={choice}
              role="menuitemradio"
              aria-checked={mode === choice}
              selected={mode === choice}
              onClick={() => {
                setThemeMode(choice);
                setAnchor(null);
              }}
            >
              <span className="theme-option-icon">
                <Icon fontSize="small" />
              </span>
              <ListItemText primary={t(themeLabels[choice])} />
              {mode === choice && <CheckRounded className="language-check" />}
            </MenuItem>
          );
        })}
      </DropdownMenu>
    </>
  );
}

export function SiteControls({ account = false }: { account?: boolean }) {
  return (
    <div className="site-controls">
      <ThemeSwitcher />
      <LanguageSwitcher />
      {account && <AccountMenu />}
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
