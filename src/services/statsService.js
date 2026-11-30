import { LOBBY_API_URL } from '../config/env.js';
import { getJson } from './httpClient.js';

// Estadísticas de los jugadores (servicio Lobby & Stats). Ruta base: /estadisticas
//
// EstadisticasDTO:      { usuarioId, partidasJugadas, victorias, derrotas, porcentajeVictorias,
//                         rachaActual, mejorRacha,
//                         porModo: [{ modoJuego, partidasJugadas, victorias, derrotas, porcentajeVictorias,
//                                     rachaActual, mejorRacha }] }
// PartidaHistorialDTO:  { partidaId, modoJuego, posicion, totalJugadores, gano, abandono, puntaje, fechaFin }
// Se calculan con las partidas terminadas que el Game Engine publica en Kafka (GameFinished).

const BASE = `${LOBBY_API_URL}/estadisticas`;

/** GET /estadisticas/{usuarioId} → EstadisticasDTO (todo en 0 si aún no ha jugado) */
export function getStats(usuarioId) {
  return getJson(`${BASE}/${encodeURIComponent(usuarioId)}`);
}

/**
 * GET /estadisticas/{usuarioId}/historial?modo=&limite= → PartidaHistorialDTO[] (más reciente primero)
 * modo: SOLO | SIXSEVEN | STOP99 (opcional). limite: 1-50.
 */
export function getMatchHistory(usuarioId, { modo, limite = 10 } = {}) {
  const params = new URLSearchParams({ limite: String(limite) });
  if (modo) params.set('modo', modo);
  return getJson(`${BASE}/${encodeURIComponent(usuarioId)}/historial?${params}`);
}
