import { useCallback, useEffect, useState } from 'react';
import { getMatchHistory, getStats } from '../../../services/statsService.js';
import { getLobbyErrorMessage } from '../../rooms/utils/lobbyErrorMessages.js';

/** Estadísticas del jugador (totales y por modo). */
export function useStats(userId) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStats(await getStats(userId));
    } catch (err) {
      setError(getLobbyErrorMessage(err, 'No se pudieron cargar tus estadísticas.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  return { stats, loading, error, reload: load };
}

export const HISTORY_PAGE = 10;
export const HISTORY_MAX = 50; // máximo que devuelve el Lobby

/**
 * Últimas partidas del jugador, filtradas por modo (null = todos).
 * "Ver más" pide 10 más cada vez, hasta 50.
 */
export function useMatchHistory(userId, mode) {
  const [limit, setLimit] = useState(HISTORY_PAGE);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Al cambiar de modo se vuelve a la primera página
  useEffect(() => {
    setLimit(HISTORY_PAGE);
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getMatchHistory(userId, { modo: mode ?? undefined, limite: limit })
      .then((data) => {
        if (!cancelled) setGames(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getLobbyErrorMessage(err, 'No se pudieron cargar tus últimas partidas.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, mode, limit]);

  // Si llegaron menos partidas de las pedidas, no hay más
  const hasMore = games.length === limit && limit < HISTORY_MAX;
  const loadMore = () => setLimit((l) => Math.min(HISTORY_MAX, l + HISTORY_PAGE));

  return { games, loading, error, hasMore, loadMore };
}
