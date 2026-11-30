import { useCallback, useState } from 'react';
import { register } from '../../../services/authService.js';
import { saveSession } from '../../../services/authStorage.js';
import { getRegisterErrorMessage } from '../utils/registerErrorMessages.js';

/**
 * Maneja la petición de registro: estado de carga, error y resultado.
 * El backend inicia sesión al registrar (devuelve token), así que se guarda la sesión.
 */
export function useRegister() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const submit = useCallback(async ({ nickname, email, password }) => {
    setLoading(true);
    setError('');
    try {
      const response = await register({ nickname: nickname.trim(), email: email.trim(), password });
      saveSession(response);
      setResult(response);
      return response;
    } catch (err) {
      setError(getRegisterErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, result };
}