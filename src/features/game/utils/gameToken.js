import { GAME_AUTH_MODE } from '../../../config/env.js';
import { getToken } from '../../../services/authStorage.js';

/**
 * Token para conectarse al WebSocket del Game Engine.
 * - AUTH_MODE=dev → "dev:<playerId>:<apodo>" (el playerId es el userId de Identity).
 * - AUTH_MODE=jwt → el JWT de Identity (su claim `sub` es el userId).
 */
export function buildGameToken(user) {
  if (GAME_AUTH_MODE === 'jwt') return getToken();
  return `dev:${user.userId}:${user.nickname || user.userId}`;
}
