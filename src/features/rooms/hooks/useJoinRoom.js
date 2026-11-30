import { useCallback, useState } from 'react';
import { joinRoom } from '../../../services/lobbyService.js';
import { getLobbyErrorMessage, isAlreadyInRoomError } from '../utils/lobbyErrorMessages.js';

/** Une al usuario a una sala por su código (POST /salas/unirseSala). */
export function useJoinRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [inActiveRoom, setInActiveRoom] = useState(false); // el Lobby lo cuenta dentro de otra sala

  const submit = useCallback(async ({ codigo, usuarioId, apodo }) => {
    setLoading(true);
    setError('');
    setInActiveRoom(false);
    try {
      return await joinRoom({ codigo, usuarioId, apodo });
    } catch (err) {
      setInActiveRoom(isAlreadyInRoomError(err));
      setError(getLobbyErrorMessage(err, 'No se pudo unir a la sala.'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError('');
    setInActiveRoom(false);
  }, []);

  return { submit, loading, error, inActiveRoom, clearError };
}