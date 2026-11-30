// Mensaje para el usuario a partir de un error del Lobby.
// El Lobby ya responde los errores de negocio en español en el campo "mensaje"
// (p. ej. "El usuario ya está en una sala activa"), así que se muestran tal cual.

export function getLobbyErrorMessage(error, fallback = 'Ocurrió un error. Inténtalo de nuevo.') {
  if (!error || error.status === 0) {
    return 'No pudimos conectar con el servidor de salas. Revisa que el Lobby esté encendido.';
  }
  if (error.body?.mensaje) return error.body.mensaje;
  if (error.status >= 500) return 'El servidor de salas tuvo un problema. Inténtalo de nuevo en un momento.';
  return fallback;
}
/** 409 "El usuario ya está en una sala activa": el Lobby todavía lo cuenta dentro de otra sala. */
export function isAlreadyInRoomError(error) {
  return error?.status === 409 && /sala activa/i.test(error.body?.mensaje ?? '');
}
