/**
 * Avisos de eventos comunes a todos los juegos (abandonos, conexiones y turno).
 * ctx: { nameOf(playerId), myId }. Devuelve { text, tone } o null.
 */
export function describeCommonEvent(event, { nameOf, myId }) {
  const p = event.payload ?? {};
  const isMe = p.playerId === myId;
  const who = nameOf(p.playerId);

  switch (event.name) {
    case 'PLAYER_LEFT':
      return isMe ? null : { text: `${who} abandonó la partida.`, tone: 'warning' };
    case 'PLAYER_DISCONNECTED':
      return isMe ? null : { text: `${who} se desconectó.`, tone: 'warning' };
    case 'PLAYER_RECONNECTED':
      return isMe ? null : { text: `${who} volvió a la partida.`, tone: 'success' };
    case 'TURN_CHANGED':
      return isMe ? { text: '¡Es tu turno!', tone: 'warning' } : null;
    default:
      return null;
  }
}
