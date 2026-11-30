// Traduce los errores de POST /auth/google (identity-auth-service) a mensajes para el usuario.

export function getGoogleErrorMessage(error) {
  if (!error || error.status === 0) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión o inténtalo más tarde.';
  }
  if (error.code === 'INVALID_GOOGLE_TOKEN' || error.status === 401) {
    return 'Google no pudo verificar tu cuenta. Inténtalo de nuevo.';
  }
  if (error.status >= 500) {
    return 'El servidor tuvo un problema al iniciar sesión con Google. Inténtalo en un momento.';
  }
  return 'No se pudo iniciar sesión con Google. Inténtalo de nuevo.';
}
