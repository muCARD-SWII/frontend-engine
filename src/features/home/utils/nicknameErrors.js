// Validación y errores de PATCH /users/me (identity-auth-service).

export const NICKNAME_MIN = 3;
export const NICKNAME_MAX = 20;

/** Error del apodo o undefined si es válido (mismas reglas que el backend: 3 a 20 caracteres). */
export function validateNickname(value) {
  const nick = value.trim();
  if (!nick) return 'Escribe tu nuevo apodo.';
  if (nick.length < NICKNAME_MIN || nick.length > NICKNAME_MAX) {
    return `El apodo debe tener entre ${NICKNAME_MIN} y ${NICKNAME_MAX} caracteres.`;
  }
  return undefined;
}

export function getNicknameErrorMessage(error) {
  if (!error || error.status === 0) return 'No pudimos conectar con el servidor. Inténtalo de nuevo.';
  if (error.code === 'INVALID_NICKNAME' || error.status === 400) {
    return `El apodo debe tener entre ${NICKNAME_MIN} y ${NICKNAME_MAX} caracteres.`;
  }
  if (error.status === 401) return 'Tu sesión venció. Cierra sesión y vuelve a entrar para cambiar el apodo.';
  return 'No se pudo cambiar el apodo. Inténtalo de nuevo.';
}
