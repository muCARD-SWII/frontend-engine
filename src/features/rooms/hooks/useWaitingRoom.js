import { useCallback, useEffect, useRef, useState } from 'react';
import { getParticipants, getRoom, leaveRoom, markReady, startGame } from '../../../services/lobbyService.js';
import { getLobbyErrorMessage } from '../utils/lobbyErrorMessages.js';

// El Lobby no tiene WebSocket: la sala se consulta cada pocos segundos (polling).
const POLL_INTERVAL_MS = 3000;

const byJoinDate = (a, b) => new Date(a.fechaIngreso) - new Date(b.fechaIngreso);

/**
 * Estado de la sala de espera: datos de la sala, participantes y acciones.
 * notFound = true cuando la sala ya no existe (404), por ejemplo si todos salieron.
 */
export function useWaitingRoom(roomId, userId) {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null); // 'ready' | 'start' | 'leave' | null
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const [roomData, participantData] = await Promise.all([getRoom(roomId), getParticipants(roomId)]);
      if (!mounted.current) return;
      setRoom(roomData);
      setParticipants([...participantData].sort(byJoinDate));
      setError('');
    } catch (err) {
      if (!mounted.current) return;
      if (err.status === 404) setNotFound(true);
      else setError(getLobbyErrorMessage(err, 'No se pudo actualizar la sala.'));
    }
  }, [roomId]);

  useEffect(() => {
    mounted.current = true;
    refresh();
    const timer = setInterval(refresh, POLL_INTERVAL_MS);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, [refresh]);

  const runAction = useCallback(
    async (name, action, fallback) => {
      setPendingAction(name);
      setError('');
      try {
        const result = await action();
        await refresh();
        return result ?? true;
      } catch (err) {
        if (mounted.current) setError(getLobbyErrorMessage(err, fallback));
        return null;
      } finally {
        if (mounted.current) setPendingAction(null);
      }
    },
    [refresh],
  );

  const ready = useCallback(
    () => runAction('ready', () => markReady(roomId, userId), 'No se pudo marcar como listo.'),
    [runAction, roomId, userId],
  );

  const start = useCallback(
    () => runAction('start', () => startGame(roomId, userId), 'No se pudo iniciar la partida.'),
    [runAction, roomId, userId],
  );

  const leave = useCallback(async () => {
    setPendingAction('leave');
    setError('');
    try {
      await leaveRoom(roomId, userId);
      return true;
    } catch (err) {
      // 404: la sala o el participante ya no existen → se considera fuera de la sala
      if (err.status === 404) return true;
      if (mounted.current) setError(getLobbyErrorMessage(err, 'No se pudo salir de la sala.'));
      return false;
    } finally {
      if (mounted.current) setPendingAction(null);
    }
  }, [roomId, userId]);

  return { room, participants, notFound, error, pendingAction, ready, start, leave };
}