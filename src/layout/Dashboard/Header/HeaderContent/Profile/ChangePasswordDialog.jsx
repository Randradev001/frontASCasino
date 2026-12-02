import { useState } from 'react';
import PropTypes from 'prop-types';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import authApi from 'api/authApi';

export default function ChangePasswordDialog({ open, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const close = () => {
    if (saving) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmation('');
    setError('');
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (newPassword.length < 8 || newPassword.length > 64) {
      setError('La nueva clave debe tener entre 8 y 64 caracteres.');
      return;
    }
    if (newPassword !== confirmation) {
      setError('La confirmación no coincide con la nueva clave.');
      return;
    }
    setSaving(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmation('');
      onClose();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No fue posible cambiar la clave.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={close} fullWidth maxWidth="xs" aria-labelledby="change-password-title">
        <form onSubmit={submit}>
          <DialogTitle id="change-password-title">Cambiar clave</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                autoFocus
                required
                fullWidth
                label="Clave actual"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
              <TextField
                required
                fullWidth
                label="Nueva clave"
                type="password"
                autoComplete="new-password"
                inputProps={{ minLength: 8, maxLength: 64 }}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <TextField
                required
                fullWidth
                label="Confirmar nueva clave"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={close} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              Guardar clave
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Snackbar open={success} autoHideDuration={5000} onClose={() => setSuccess(false)}>
        <Alert severity="success" onClose={() => setSuccess(false)} sx={{ width: '100%' }}>
          La clave se cambió correctamente.
        </Alert>
      </Snackbar>
    </>
  );
}

ChangePasswordDialog.propTypes = { open: PropTypes.bool.isRequired, onClose: PropTypes.func.isRequired };
