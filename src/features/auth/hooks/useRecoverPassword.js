import { useCallback, useState } from 'react';
import { recoverPassword } from '../../../services/authService.js';
import { getRecoverErrorMessage } from '../utils/recoverErrorMessages.js';

/** Petición de recuperar contraseña: carga, error y resultado ({ user, newRecoveryCode }). */
export function useRecoverPassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const submit = useCallback(async ({ email, code, newPassword }) => {
    setLoading(true);
    setError('');
    try {
      const response = await recoverPassword({ email: email.trim(), code: code.trim(), newPassword });
      setResult(response);
      return response;
    } catch (err) {
      setError(getRecoverErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, result };
}
