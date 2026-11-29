import { useState } from 'react';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import { usePreferences } from '../../theme/Preferences';

export function PasswordField(props: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const { t } = usePreferences();
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              type="button"
              edge="end"
              aria-label={t(visible ? 'hidePassword' : 'showPassword')}
              aria-pressed={visible}
              onClick={() => setVisible((value) => !value)}
              onMouseDown={(event) => event.preventDefault()}
            >
              {visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}
