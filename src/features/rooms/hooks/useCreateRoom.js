import { useCallback, useState } from 'react';
import { createRoom } from '../../../services/lobbyService.js';
import { getLobbyErrorMessage, isAlreadyInRoomError } from '../utils/lobbyErrorMessages.js';

/** Crea una sala en el Lobby (POST /salas/crearSala). */
export function useCreateRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [inActiveRoom, setInActiveRoom] = useState(false); // el Lobby lo cuenta dentro de otra sala

  const submit = useCallback(async ({ modoJuego, creadorId, capacidadMaxima, apodo }) => {
    setLoading(true);
    setError('');
    setInActiveRoom(false);
    try {
      return await createRoom({ modoJuego, creadorId, capacidadMaxima, apodo });
    } catch (err) {
      setInActiveRoom(isAlreadyInRoomError(err));
      setError(getLobbyErrorMessage(err, 'No se pudo crear la sala.'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, inActiveRoom };
}