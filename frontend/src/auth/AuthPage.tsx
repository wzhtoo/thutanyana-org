import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Container, TextField } from '@mui/material';
import LockOutlined from '@mui/icons-material/LockOutlined';
import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import { Brand } from '../components/Brand';
import { SiteControls } from '../components/Controls';
import { PasswordField } from '../components/ui/PasswordField';
import { FormFeedback } from '../components/ui/FormFeedback';
import { usePreferences } from '../theme/Preferences';
import { useAuth } from './AuthProvider';
import { api, apiPaths, ApiError, errorMessage } from '../lib/api';
import {
  emailInput,
  passwordInput,
  resetTokenInput,
  type AuthOptions,
} from '../../../shared/contracts/auth';
import product from '../../../shared/config/product.json';

export function AuthPage({ mode = 'login' }: { mode?: 'login' | 'forgot' | 'reset' }) {
  const { t } = usePreferences();
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [recovery, setRecovery] = useState<boolean | null>(null);
  const [token] = useState(() =>
    mode === 'reset' ? new URLSearchParams(window.location.hash.slice(1)).get('token') || '' : '',
  );
  const validToken = resetTokenInput.safeParse(token).success;
  useEffect(() => {
    if (mode === 'reset')
      window.history.replaceState(window.history.state, '', window.location.pathname);
    if (mode !== 'forgot') return;
    let active = true;
    api<AuthOptions>(apiPaths.authOptions)
      .then((options) => {
        if (active) setRecovery(options.passwordReset);
      })
      .catch(() => {
        if (active) setRecovery(false);
      });
    return () => {
      active = false;
    };
  }, [mode]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || auth.busy) return;
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const email = emailInput.safeParse(data.email);
    if (mode !== 'reset' && !email.success) {
      setError(t('invalidEmail'));
      return;
    }
    if (mode === 'reset') {
      if (!passwordInput.safeParse(data.password).success) {
        setError(t('passwordRequirements'));
        return;
      }
      if (data.password !== data.confirmPassword) {
        setError(t('passwordMismatch'));
        return;
      }
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await auth.signIn({ email: email.data!, password: String(data.password) });
        navigate('/admin', { replace: true });
      } else if (mode === 'forgot') {
        await api(apiPaths.forgotPassword, {
          method: 'POST',
          body: JSON.stringify({ email: email.data }),
        });
        setDone(true);
      } else {
        await api(apiPaths.resetPassword, {
          method: 'POST',
          body: JSON.stringify({
            token,
            password: data.password,
            confirmPassword: data.confirmPassword,
          }),
        });
        auth.invalidate();
        setDone(true);
      }
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 429
          ? t('authTooMany')
          : e instanceof ApiError && e.status === 401
            ? t('invalidCredentials')
            : e instanceof ApiError && e.status === 400 && mode === 'reset'
              ? t('resetLinkInvalid')
              : e instanceof ApiError && e.status === 503 && mode !== 'login'
                ? t('recoveryUnavailable')
                : errorMessage(e, t('unavailable')),
      );
    } finally {
      setBusy(false);
    }
  }
  const blocked = (mode === 'forgot' && recovery !== true) || (mode === 'reset' && !validToken);
  return (
    <div className="login-page">
      <header>
        <Brand />
        <SiteControls account />
      </header>
      <Container maxWidth="sm">
        <form className="login-form panel" onSubmit={(e) => void submit(e)} aria-busy={busy}>
          <div className="login-mark">{done ? <MarkEmailReadOutlined /> : <LockOutlined />}</div>
          <span className="overline">{t('adminAccess')}</span>
          <h1>
            {t(
              done
                ? mode === 'forgot'
                  ? 'checkInbox'
                  : 'passwordUpdated'
                : mode === 'login'
                  ? 'welcome'
                  : mode === 'forgot'
                    ? 'forgotPassword'
                    : 'resetPassword',
            )}
          </h1>
          <p>
            {t(
              done
                ? mode === 'forgot'
                  ? 'resetEmailSent'
                  : 'resetComplete'
                : mode === 'login'
                  ? 'loginIntro'
                  : mode === 'forgot'
                    ? 'forgotPasswordIntro'
                    : 'resetPasswordIntro',
            )}
          </p>
          <FormFeedback error={error || (mode === 'login' ? auth.error : '')} />
          {!done && mode === 'forgot' && recovery === false && (
            <Alert severity="info">{t('recoveryUnavailable')}</Alert>
          )}
          {!done && mode === 'forgot' && recovery === null && <p role="status">{t('loading')}</p>}
          {!done && mode === 'reset' && !validToken && (
            <Alert severity="warning">{t('resetLinkInvalid')}</Alert>
          )}
          {!done && !blocked && (
            <>
              {mode !== 'reset' && (
                <TextField
                  type="email"
                  name="email"
                  label={t('email')}
                  autoComplete="username"
                  required
                  inputProps={{ maxLength: 254 }}
                  disabled={busy}
                />
              )}
              {mode !== 'forgot' && (
                <PasswordField
                  name="password"
                  label={t(mode === 'reset' ? 'newPassword' : 'password')}
                  autoComplete={mode === 'reset' ? 'new-password' : 'current-password'}
                  required
                  disabled={busy}
                  helperText={mode === 'reset' ? t('passwordRequirements') : undefined}
                />
              )}
              {mode === 'reset' && (
                <PasswordField
                  name="confirmPassword"
                  label={t('confirmPassword')}
                  autoComplete="new-password"
                  required
                  disabled={busy}
                />
              )}
              {mode === 'login' && (
                <Link to="/admin/forgot-password" className="text-link forgot-password-link">
                  {t('forgotPassword')}
                </Link>
              )}
              <Button variant="contained" type="submit" disabled={busy || auth.busy}>
                {t(
                  busy || auth.busy
                    ? 'loading'
                    : mode === 'login'
                      ? 'signIn'
                      : mode === 'forgot'
                        ? 'sendResetLink'
                        : 'savePassword',
                )}
              </Button>
            </>
          )}
          {mode === 'reset' && (!validToken || error === t('resetLinkInvalid')) && !done && (
            <Button component={Link} to="/admin/forgot-password" variant="outlined">
              {t('requestNewLink')}
            </Button>
          )}
          {(mode !== 'login' || done) && (
            <Button component={Link} to="/admin" variant={done ? 'contained' : 'text'}>
              {t('backToSignIn')}
            </Button>
          )}
          <Link to="/" className="text-link">
            {t('backHome')}
          </Link>
        </form>
      </Container>
      <footer lang="en">
        {product.legalName} · {product.tagline}
      </footer>
    </div>
  );
}
