import { useCallback, useState } from 'react';
import { joinRoom } from '../../../services/lobbyService.js';
import { getLobbyErrorMessage } from '../utils/lobbyErrorMessages.js';

/** Une al usuario a una sala por su código (POST /salas/unirseSala). */
export function useJoinRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = useCallback(async ({ codigo, usuarioId, apodo }) => {
    setLoading(true);
    setError('');
    try {
      return await joinRoom({ codigo, usuarioId, apodo });
    } catch (err) {
      setError(getLobbyErrorMessage(err, 'No se pudo unir a la sala.'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, clearError: () => setError('') };
}