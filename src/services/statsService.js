import { LOBBY_API_URL } from '../config/env.js';
import { getJson } from './httpClient.js';

// Estadísticas de los jugadores (servicio Lobby & Stats). Ruta base: /estadisticas
//
// EstadisticasDTO:      { usuarioId, partidasJugadas, victorias, derrotas, porcentajeVictorias,
//                         rachaActual, mejorRacha, porModo: [{ modoJuego, partidasJugadas, victorias, porcentajeVictorias }] }
// PartidaHistorialDTO:  { partidaId, modoJuego, posicion, totalJugadores, gano, puntaje, fechaFin }
// Se calculan con las partidas terminadas que el Game Engine publica en Kafka (GameFinished).

const BASE = `${LOBBY_API_URL}/estadisticas`;

/** GET /estadisticas/{usuarioId} → EstadisticasDTO (todo en 0 si aún no ha jugado) */
export function getStats(usuarioId) {
  return getJson(`${BASE}/${encodeURIComponent(usuarioId)}`);
}

/** GET /estadisticas/{usuarioId}/historial?limite= → PartidaHistorialDTO[] (más reciente primero) */
export function getMatchHistory(usuarioId, limite = 10) {
  return getJson(`${BASE}/${encodeURIComponent(usuarioId)}/historial?limite=${limite}`);
}
