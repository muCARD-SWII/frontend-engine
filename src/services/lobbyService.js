import { LOBBY_API_URL } from '../config/env.js';
import { deleteRequest, getJson, postJson, putJson } from './httpClient.js';

// Cliente del microservicio Lobby (salas-service). Ruta base: /salas
//
// SalaRespuestaDTO:          { id, codigo, modoJuego, creadorId, estado, capacidadMaxima,
//                              fechaCreacion, cantidadParticipantes }
// ParticipanteRespuestaDTO:  { usuarioId, apodo, listo, fechaIngreso }
// Errores:                   { status, error, mensaje, timestamp }
//
// El Lobby no valida JWT: identifica al usuario por el usuarioId (userId de Identity).

const BASE = `${LOBBY_API_URL}/salas`;
const userParam = (usuarioId) => `usuarioId=${encodeURIComponent(usuarioId)}`;

/** POST /salas/crearSala — body { modoJuego, creadorId, capacidadMaxima, apodo? } → 201 SalaRespuestaDTO */
export function createRoom({ modoJuego, creadorId, capacidadMaxima, apodo }) {
  return postJson(`${BASE}/crearSala`, { modoJuego, creadorId, capacidadMaxima, apodo });
}

/** GET /salas/salaById/{salaId} → 200 SalaRespuestaDTO */
export function getRoom(salaId) {
  return getJson(`${BASE}/salaById/${encodeURIComponent(salaId)}`);
}

/** GET /salas/participantes/{salaId} → 200 ParticipanteRespuestaDTO[] */
export function getParticipants(salaId) {
  return getJson(`${BASE}/participantes/${encodeURIComponent(salaId)}`);
}

/** PUT /salas/marcarListo/{salaId}?usuarioId= → 200 SalaRespuestaDTO */
export function markReady(salaId, usuarioId) {
  return putJson(`${BASE}/marcarListo/${encodeURIComponent(salaId)}?${userParam(usuarioId)}`);
}

/**
 * POST /salas/iniciarPartida/{salaId}?usuarioId= → 200 SalaRespuestaDTO (estado EN_CURSO)
 * El Lobby crea la partida en el Game Engine con gameId = id de la sala.
 * 502/503 si el Game Engine la rechazó o no respondió (la sala sigue en ESPERANDO).
 */
export function startGame(salaId, usuarioId) {
  return postJson(`${BASE}/iniciarPartida/${encodeURIComponent(salaId)}?${userParam(usuarioId)}`);
}

/** DELETE /salas/salirSala/{salaId}?usuarioId= → 204 sin cuerpo */
export function leaveRoom(salaId, usuarioId) {
  return deleteRequest(`${BASE}/salirSala/${encodeURIComponent(salaId)}?${userParam(usuarioId)}`);
}

/**
 * DELETE /salas/salirSalaActiva?usuarioId= → 204 sin cuerpo
 * Saca al usuario de la sala activa en la que esté (en espera o en curso), sin saber cuál.
 * No hace nada si no está en ninguna.
 */
export function leaveActiveRoom(usuarioId) {
  return deleteRequest(`${BASE}/salirSalaActiva?${userParam(usuarioId)}`);
}

/** POST /salas/unirseSala — body { codigo, usuarioId, apodo? } → 200 SalaRespuestaDTO (el jugador entra "No listo") */
export function joinRoom({ codigo, usuarioId, apodo }) {
  return postJson(`${BASE}/unirseSala`, { codigo, usuarioId, apodo });
}
