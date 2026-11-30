// Traduce los errores de POST /auth/register (identity-auth-service) a mensajes para el usuario.

export function getRegisterErrorMessage(error) {
  if (!error || error.status === 0) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión o inténtalo más tarde.';
  }
  if (error.code === 'EMAIL_ALREADY_IN_USE' || error.status === 409) {
    return 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo.';
  }
  if (error.status === 429) {
    return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
  }
  if (error.status >= 500) {
    return 'El servidor tuvo un problema al crear la cuenta. Inténtalo de nuevo en un momento.';
  }
  return 'No se pudo crear la cuenta. Inténtalo de nuevo.';
}