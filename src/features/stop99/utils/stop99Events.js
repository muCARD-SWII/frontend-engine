import { cardLabel } from './stop99Rules.js';

const ELIMINATION_REASONS = {
  OVER_99: { me: 'te pasaste de 99', other: 'se pasó de 99' },
  CANNOT_PLAY_TWO: { me: 'no podías jugar 2 cartas', other: 'no podía jugar 2 cartas' },
};

/**
 * Convierte un evento del Game Engine en un aviso { text, tone } (o null si no se avisa).
 * ctx: { nameOf(playerId), myId }
 */
export function describeStop99Event(event, { nameOf, myId }) {
  const p = event.payload ?? {};
  const isMe = p.playerId === myId;
  const who = isMe ? 'Tú' : nameOf(p.playerId);

  switch (event.name) {
    case 'CARD_PLAYED':
      return isMe ? null : { text: `${who} jugó ${cardLabel(p.card)}.`, tone: 'info' };
    case 'DIRECTION_CHANGED':
      return { text: 'Se invirtió el orden de los turnos.', tone: 'info' };
    case 'DOUBLE_PLAY_PENDING':
      return p.targetPlayerId === myId
        ? { text: '¡Bota 2! En tu turno debes jugar 2 cartas.', tone: 'warning' }
        : { text: `${nameOf(p.targetPlayerId)} deberá jugar 2 cartas.`, tone: 'warning' };
    case 'STOP99_DISCARD':
      return {
        text: isMe
          ? 'Tenías 4 cartas Stop99: se descartaron y robaste 4 nuevas.'
          : `${who} descartó 4 cartas Stop99 y robó 4 nuevas.`,
        tone: 'info',
      };
    case 'ELIMINATED': {
      const reason = ELIMINATION_REASONS[p.reason];
      if (isMe) return { text: `Quedaste eliminado${reason ? `: ${reason.me}` : ''}.`, tone: 'danger' };
      return { text: `${who} quedó eliminado${reason ? `: ${reason.other}` : ''}.`, tone: 'danger' };
    }
    case 'PLAYER_LEFT':
      return { text: `${who} abandonó la partida.`, tone: 'warning' };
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
