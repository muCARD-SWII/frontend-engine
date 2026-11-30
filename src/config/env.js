// Configuración leída de las variables de entorno de Vite (.env).
export const IDENTITY_API_URL = (import.meta.env.VITE_IDENTITY_API_URL || 'http://localhost:3001').replace(/\/$/, '');
