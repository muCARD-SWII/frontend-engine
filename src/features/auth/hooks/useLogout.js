import { useCallback, useState } from 'react';
import { logout } from '../../../services/authService.js';
import { clearSession, getStoredUser, getToken } from '../../../services/authStorage.js';
import { leaveRoom } from '../../../services/lobbyService.js';
import { clearCurrentRoomId, getCurrentRoomId } from '../../../services/roomStorage.js';
import { clearCurrentGame } from '../../../services/gameStorage.js';

/**
 * Cierra la sesión: si estaba en una sala de espera la deja (DELETE /salas/salirSala),
 * avisa al backend (POST /auth/logout) y borra el token del navegador.
 * Como el logout es stateless, la sesión se borra localmente aunque las peticiones fallen
 * (por ejemplo, si el token ya expiró o el servidor no responde).
 */
export function useLogout() {
  const [loading, setLoading] = useState(false);

  const submit = useCallback(async () => {
    setLoading(true);
    try {
      // Sin esto el Lobby lo sigue contando dentro de la sala y luego no lo deja crear ni unirse a otra.
      const roomId = getCurrentRoomId();
      const userId = getStoredUser()?.userId;
      if (roomId && userId) await leaveRoom(roomId, userId).catch(() => {});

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
