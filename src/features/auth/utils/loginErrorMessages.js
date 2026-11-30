// Traduce los errores de POST /auth/login (identity-auth-service) a mensajes para el usuario.

export function getLoginErrorMessage(error) {
  if (!error || error.status === 0) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión o inténtalo más tarde.';
  }
  if (error.code === 'INVALID_CREDENTIALS' || error.status === 401) {
    return 'Correo o contraseña incorrectos.';
  }
  if (error.status === 429) {
    return 'Demasiados intentos de inicio de sesión. Espera unos minutos e inténtalo de nuevo.';
  }
  if (error.status >= 500) {
    return 'El servidor tuvo un problema al iniciar sesión. Inténtalo de nuevo en un momento.';
  }
  return 'No se pudo iniciar sesión. Inténtalo de nuevo.';
}
