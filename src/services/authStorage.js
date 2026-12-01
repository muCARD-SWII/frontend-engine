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

/** Actualiza los datos guardados del usuario (p. ej. tras cambiar el apodo). */
export function saveStoredUser(user) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // almacenamiento no disponible: el cambio se ve hasta recargar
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

/** Lee el claim `exp` (segundos) del JWT sin verificar la firma; null si no se puede leer. */
function readTokenExpiration(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' ? exp : null;
  } catch {
    return null;
  }
}

/** true si hay un token guardado que todavía no ha expirado (el JWT dura 1 hora). */
export function hasValidSession() {
  const token = getToken();
  if (!token) return false;
  const exp = readTokenExpiration(token);
  return exp !== null && exp * 1000 > Date.now();
}