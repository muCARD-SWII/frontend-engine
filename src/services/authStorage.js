// Guarda la sesión en el navegador.
// El backend es stateless: el JWT (RS256, expira en 1 hora) lo conserva el cliente
// y se envía luego como "Authorization: Bearer <token>" en las rutas protegidas.

const TOKEN_KEY = 'mucard.token';
const USER_KEY = 'mucard.user';

export function saveSession({ token, user }) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // almacenamiento no disponible (modo privado, etc.): la sesión no persiste
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // nada que limpiar
  }
}
