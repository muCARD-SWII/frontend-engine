import { useCallback, useState } from 'react';
import { logout } from '../../../services/authService.js';
import { clearSession, getToken } from '../../../services/authStorage.js';
import { clearCurrentRoomId } from '../../../services/roomStorage.js';
import { clearCurrentGame } from '../../../services/gameStorage.js';

/**
 * Cierra la sesión: avisa al backend (POST /auth/logout) y borra el token del navegador.
 * Como el logout es stateless, la sesión se borra localmente aunque la petición falle
 * (por ejemplo, si el token ya expiró o el servidor no responde).
 */
export function useLogout() {
  const [loading, setLoading] = useState(false);

  const submit = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      if (token) await logout(token);
    } catch {
      // se ignora: la sesión se elimina igualmente en el cliente
    } finally {
      clearSession();
      clearCurrentRoomId();
      clearCurrentGame();
      setLoading(false);
    }
  }, []);

  return { submit, loading };
}