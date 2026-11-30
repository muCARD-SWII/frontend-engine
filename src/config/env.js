// Configuración leída de las variables de entorno de Vite (.env).
const trimSlash = (url) => url.replace(/\/$/, '');

export const IDENTITY_API_URL = trimSlash(import.meta.env.VITE_IDENTITY_API_URL || 'http://localhost:3001');
export const LOBBY_API_URL = trimSlash(import.meta.env.VITE_LOBBY_API_URL || 'http://localhost:8082');

// Game Engine (WebSocket). El gameId de una partida es el id de la sala del Lobby.
export const GAME_ENGINE_WS_URL = trimSlash(import.meta.env.VITE_GAME_ENGINE_WS_URL || 'ws://localhost:8000');
// Debe coincidir con AUTH_MODE del Game Engine:
//  - "dev": token de desarrollo dev:<userId>:<apodo> (sin seguridad, solo para pruebas)
//  - "jwt": el JWT de identity-auth-service
export const GAME_AUTH_MODE = import.meta.env.VITE_GAME_AUTH_MODE === 'jwt' ? 'jwt' : 'dev';

// Client ID de OAuth de Google (el mismo GOOGLE_CLIENT_ID de identity-auth-service).
// Vacío = el botón "Continuar con Google" se muestra deshabilitado.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
