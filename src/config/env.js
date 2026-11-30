// Configuración leída de las variables de entorno de Vite (.env).
const trimSlash = (url) => url.replace(/\/$/, '');

export const IDENTITY_API_URL = trimSlash(import.meta.env.VITE_IDENTITY_API_URL || 'http://localhost:3001');
export const LOBBY_API_URL = trimSlash(import.meta.env.VITE_LOBBY_API_URL || 'http://localhost:8082');