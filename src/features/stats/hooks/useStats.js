import { useCallback, useEffect, useState } from 'react';
import { getMatchHistory, getStats } from '../../../services/statsService.js';
import { getLobbyErrorMessage } from '../../rooms/utils/lobbyErrorMessages.js';

const HISTORY_SIZE = 10;

/** Carga las estadísticas y las últimas partidas del jugador. */
export function useStats(userId) {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, historyData] = await Promise.all([getStats(userId), getMatchHistory(userId, HISTORY_SIZE)]);
      setStats(statsData);
      setHistory(historyData);
    } catch (err) {
      setError(getLobbyErrorMessage(err, 'No se pudieron cargar tus estadísticas.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  return { stats, history, loading, error, reload: load };
}
