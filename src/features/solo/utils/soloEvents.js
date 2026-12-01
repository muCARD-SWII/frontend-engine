import { cardLabel, colorInfo } from './soloRules.js';
import { describeCommonEvent } from '../../game/utils/commonEvents.js';

/**
 * Convierte un evento de Solo en un aviso { text, tone } (o null).
 * Los CARD_DRAWN se agrupan en SoloGame ("Diego robó 4 cartas"), por eso aquí no se avisan.
 */
export function describeSoloEvent(event, { nameOf, myId }) {
  const p = event.payload ?? {};
  const isMe = p.playerId === myId;
  const who = nameOf(p.playerId);

  switch (event.name) {
    case 'CARD_PLAYED':
      return isMe ? null : { text: `${who} jugó ${cardLabel(p.card)}.`, tone: 'info' };
    case 'COLOR_CHANGED': {
      const color = colorInfo(p.color)?.label ?? p.color;
      return { text: isMe ? `Cambiaste el color a ${color}.` : `${who} cambió el color a ${color}.`, tone: 'info' };
    }
    case 'DIRECTION_CHANGED':
      return { text: 'Se invirtió el orden de los turnos.', tone: 'info' };
    case 'TURN_SKIPPED':
      return isMe ? { text: 'Perdiste tu turno.', tone: 'danger' } : { text: `${who} pierde su turno.`, tone: 'info' };
    case 'SOLO':
      return isMe
        ? { text: p.early ? '¡Cantaste SOLO antes de jugar!' : '¡Cantaste SOLO!', tone: 'success' }
        : { text: p.early ? `¡${who} cantó SOLO!` : `¡${who} cantó SOLO! Le queda una carta.`, tone: 'warning' };
    case 'SOLO_CAUGHT': {
      const by = nameOf(p.caughtBy);
      if (isMe) return { text: `¡${by} te pilló sin cantar SOLO! Robas 2 cartas.`, tone: 'danger' };
      if (p.caughtBy === myId) return { text: `¡Pillaste a ${who}! Roba 2 cartas.`, tone: 'success' };
      return { text: `¡${by} pilló a ${who}! Roba 2 cartas.`, tone: 'warning' };
    }
    case 'CARD_DRAWN':
      return null;
    default:
      return describeCommonEvent(event, { nameOf, myId });
  }
}

/** Mensajes para los errores propios de Solo. */
export const SOLO_ERROR_MESSAGES = {
  CARD_NOT_PLAYABLE: 'Esa carta no coincide en color, número ni símbolo con la de la mesa.',
  COLOR_REQUIRED: 'Elige un color para el comodín.',
  COLOR_NOT_ALLOWED: 'Solo los comodines cambian el color.',
  INVALID_COLOR: 'Ese color no es válido.',
  ALREADY_DRAWN: 'Ya robaste una carta en este turno.',
  MUST_DRAW_BEFORE_PASS: 'Para pasar el turno primero tienes que robar.',
  ONLY_DRAWN_CARD_PLAYABLE: 'Después de robar solo puedes jugar la carta que robaste, o pasar.',
  SOLO_NOT_APPLICABLE: 'Ya no se puede cantar ¡SOLO!',
  DRAW_FOUR_NOT_ALLOWED: 'No puedes jugar +4 si tienes una carta del color actual.',
};
