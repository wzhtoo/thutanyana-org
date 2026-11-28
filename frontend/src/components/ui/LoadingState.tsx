import { CircularProgress } from '@mui/material';
import { usePreferences } from '../../theme/Preferences';
export function LoadingState() {
  const { t } = usePreferences();
  return (
    <div className="empty-state loading-state" role="status" aria-live="polite">
      <CircularProgress size={30} aria-hidden="true" />
      <p>{t('loading')}</p>
    </div>
  );
}
