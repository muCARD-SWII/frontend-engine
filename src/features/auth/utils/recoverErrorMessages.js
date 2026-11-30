// Traduce los errores de POST /auth/recover (identity-auth-service) a mensajes para el usuario.

export function getRecoverErrorMessage(error) {
  if (!error || error.status === 0) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión o inténtalo más tarde.';
  }
  if (error.code === 'INVALID_RECOVERY_CODE') {
    return 'El código de recuperación no es válido o ya se usó.';
  }
  if (error.code === 'USER_NOT_FOUND' || error.status === 404) {
    return 'No encontramos una cuenta con ese correo.';
  }
  if (error.status === 429) {
    return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
  }
  if (error.status >= 500) {
    return 'El servidor tuvo un problema. Inténtalo de nuevo en un momento.';
  }
  return 'No se pudo cambiar la contraseña. Revisa los datos e inténtalo de nuevo.';
}
