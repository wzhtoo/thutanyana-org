import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Button, Divider, ListItemIcon, ListSubheader, MenuItem } from '@mui/material';
import PersonOutline from '@mui/icons-material/PersonOutline';
import LoginOutlined from '@mui/icons-material/LoginOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import { DropdownMenu } from './ui/DropdownMenu';
import { FormFeedback } from './ui/FormFeedback';
import { useAuth } from '../auth/AuthProvider';
import { usePreferences } from '../theme/Preferences';

export function AccountMenu() {
  const { user, checking, busy, error, signOut } = useAuth();
  const { t } = usePreferences();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const navigate = useNavigate();
  const location = useLocation();
  async function logout() {
    try {
      await signOut();
      setAnchor(null);
      if (location.pathname.startsWith('/admin')) navigate('/admin', { replace: true });
    } catch {
      /* The menu keeps the error and retry action visible. */
    }
  }
  return (
    <>
      <Button
        className="account-trigger"
        id={`${id}-trigger`}
        type="button"
        disabled={checking || busy}
        aria-label={t('accountMenu')}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? `${id}-menu` : undefined}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setAnchor(e.currentTarget);
          }
        }}
      >
        <Avatar className="account-avatar">
          {user ? user.name.slice(0, 1).toLocaleUpperCase() : <PersonOutline fontSize="small" />}
        </Avatar>
        <ExpandMoreRounded className="account-chevron" fontSize="small" />
      </Button>
      <DropdownMenu
        id={`${id}-menu`}
        anchorEl={anchor}
        labelledBy={`${id}-trigger`}
        onClose={() => setAnchor(null)}
        align="end"
        className="account-menu"
      >
        <ListSubheader component="li" role="presentation" className="account-summary" disableSticky>
          <span className="account-eyebrow">{t(user ? 'signedInAs' : 'adminAccess')}</span>
          <strong>{user ? user.name : t('welcome')}</strong>
          {user && (
            <span className="account-email" dir="ltr">
              {user.email}
            </span>
          )}
        </ListSubheader>
        <Divider />
        <MenuItem component={Link} to="/admin" onClick={() => setAnchor(null)}>
          <ListItemIcon>
            {user ? <DashboardOutlined fontSize="small" /> : <LoginOutlined fontSize="small" />}
          </ListItemIcon>
          {t(user ? 'admin' : 'signIn')}
        </MenuItem>
        {user && (
          <MenuItem component={Link} to="/" onClick={() => setAnchor(null)}>
            <ListItemIcon>
              <OpenInNewOutlined fontSize="small" />
            </ListItemIcon>
            {t('website')}
          </MenuItem>
        )}
        {user && <Divider />}
        {user && (
          <MenuItem disabled={busy} onClick={() => void logout()}>
            <ListItemIcon>
              <LogoutOutlined fontSize="small" />
            </ListItemIcon>
            {t(busy ? 'signingOut' : 'signOut')}
          </MenuItem>
        )}
        {error && (
          <li className="account-feedback" role="presentation">
            <FormFeedback error={error} />
          </li>
        )}
      </DropdownMenu>
    </>
  );
}
