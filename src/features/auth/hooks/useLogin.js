import { useCallback, useState } from 'react';
import { login } from '../../../services/authService.js';
import { saveSession } from '../../../services/authStorage.js';
import { getLoginErrorMessage } from '../utils/loginErrorMessages.js';

/**
 * Maneja la petición de login: estado de carga, error y sesión resultante.
 * Al iniciar sesión guarda el token y el usuario (ver authStorage).
 */
export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);

  const submit = useCallback(async ({ email, password }) => {
    setLoading(true);
    setError('');
    try {
      const result = await login({ email: email.trim(), password });
      saveSession(result);
      setSession(result);
      return result;
    } catch (err) {
      setError(getLoginErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, session };
}
