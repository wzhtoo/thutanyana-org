import { Alert } from '@mui/material';
export function FormFeedback({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <div className="form-feedback">
      {error && (
        <Alert severity="error" role="alert">
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" role="status">
          {success}
        </Alert>
      )}
    </div>
  );
}
