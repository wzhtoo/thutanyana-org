import { IconButton, Tooltip, FormControl, NativeSelect } from '@mui/material';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import { usePreferences } from '../theme/Preferences';
import type { Locale } from '../types';
export function PreferenceControls() {
  const { locale, setLocale, dark, toggleTheme, t } = usePreferences();
  return (
    <div className="preference-controls">
      <Tooltip title={t(dark ? 'light' : 'dark')}>
        <IconButton aria-label={t(dark ? 'light' : 'dark')} onClick={toggleTheme} color="inherit">
          {dark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
        </IconButton>
      </Tooltip>
      <FormControl variant="standard">
        <NativeSelect
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
          disableUnderline
          inputProps={{ 'aria-label': t('language') }}
        >
          <option value="en">EN</option>
          <option value="my">မြန်မာ</option>
          <option value="zh">中文</option>
        </NativeSelect>
      </FormControl>
    </div>
  );
}
