import { IDENTITY_API_URL } from '../config/env.js';
import { patchJson } from './httpClient.js';

/**
 * Cambiar el apodo del usuario (identity-auth-service).
 * Endpoint: PATCH /users/me
 * Header:   Authorization: Bearer <token>
 * Body:     { nickname }  (3 a 20 caracteres)
 * 200:      { userId, email, nickname, emailVerified, authMethods }
 * 400:      { code: "INVALID_NICKNAME" }   401: token vencido o inválido
 * El userId no cambia, así que las estadísticas e historial (que el Lobby guarda por userId) se conservan.
 */
export function updateNickname(token, nickname) {
  return patchJson(`${IDENTITY_API_URL}/users/me`, { nickname }, { token });
}
