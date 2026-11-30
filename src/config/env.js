// Configuración leída de las variables de entorno de Vite (.env).
const trimSlash = (url) => url.replace(/\/$/, '');

// Por defecto todo sale por el mismo origen del frontend. Vite (vite.config.js) redirige
// /identity, /lobby y /game a los microservicios que corren en la misma máquina, así que
// solo el frontend necesita publicarse (p. ej. con `tailscale serve`).
export const IDENTITY_API_URL = trimSlash(import.meta.env.VITE_IDENTITY_API_URL || '/identity');
export const LOBBY_API_URL = trimSlash(import.meta.env.VITE_LOBBY_API_URL || '/lobby');

// Game Engine (WebSocket). El gameId de una partida es el id de la sala del Lobby.
// Si el sitio se abre con https, el WebSocket debe ser wss.
const defaultGameWsUrl = () => {
  if (typeof window === 'undefined') return 'ws://localhost:8000';
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${window.location.host}/game`;
};
export const GAME_ENGINE_WS_URL = trimSlash(import.meta.env.VITE_GAME_ENGINE_WS_URL || defaultGameWsUrl());
// Debe coincidir con AUTH_MODE del Game Engine:
//  - "dev": token de desarrollo dev:<userId>:<apodo> (sin seguridad, solo para pruebas)
//  - "jwt": el JWT de identity-auth-service
export const GAME_AUTH_MODE = import.meta.env.VITE_GAME_AUTH_MODE === 'jwt' ? 'jwt' : 'dev';

// Client ID de OAuth de Google (el mismo GOOGLE_CLIENT_ID de identity-auth-service).
// Vacío = el botón "Continuar con Google" se muestra deshabilitado.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
