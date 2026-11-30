// Mensajes para los códigos de error que el Game Engine envía por WebSocket
// ({"type":"error","code":...}). El estado de la partida no cambia cuando hay error.

const MESSAGES = {
  NOT_YOUR_TURN: 'No es tu turno.',
  CARD_NOT_IN_HAND: 'Esa carta ya no está en tu mano.',
  GAME_FINISHED: 'La partida ya terminó.',
  PLAYER_ELIMINATED: 'Estás eliminado: ya no puedes jugar cartas.',
  ACTION_NOT_ALLOWED_IN_MODE: 'Esa acción no está permitida ahora.',
  RATE_LIMITED: 'Vas muy rápido. Espera un momento.',
  INVALID_PAYLOAD: 'La jugada no es válida.',
  MALFORMED_MESSAGE: 'La jugada no es válida.',
  COMMAND_ID_REUSED: 'La jugada ya se había enviado.',
  INTERNAL_ERROR: 'El servidor tuvo un problema. Inténtalo de nuevo.',
  // Stop99
  STOP99_CARD_NOT_PLAYABLE: 'Las cartas Stop99 no se pueden jugar: se descartan solas cuando tienes 4.',
};

export function getGameErrorMessage(code) {
  return MESSAGES[code] ?? 'No se pudo realizar la jugada.';
}

// Códigos de cierre del WebSocket que no se deben reintentar
export const FINAL_CLOSE_CODES = {
  1000: 'Saliste de la partida.',
  4401: 'No se pudo validar tu sesión en el servidor de juego.',
  4403: 'No perteneces a esta partida.',
  4404: 'La partida no existe en el servidor de juego.',
  4409: 'Abriste esta partida en otra pestaña o ventana.',
};
