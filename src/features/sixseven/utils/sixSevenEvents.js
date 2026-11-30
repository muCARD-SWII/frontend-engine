import { describeCommonEvent } from '../../game/utils/commonEvents.js';
import { ROUND_BONUS, SEVEN_BONUS } from './sixSevenRules.js';

/** Convierte un evento de SixSeven en un aviso { text, tone } (o null). */
export function describeSixSevenEvent(event, { nameOf, myId }) {
  const p = event.payload ?? {};
  const isMe = p.playerId === myId;
  const who = nameOf(p.playerId);

  switch (event.name) {
    case 'CARD_DRAWN':
      return null; // las cartas de todos se ven en la mesa
    case 'SECOND_CHANCE_USED':
      return isMe
        ? { text: '¡Second Chance! Descartaste la carta repetida y sigues jugando.', tone: 'success' }
        : { text: `${who} usó Second Chance y se salvó de una repetida.`, tone: 'info' };
    case 'PLAYER_BUSTED':
      return isMe
        ? { text: `Sacaste otro ${p.card?.value}: pierdes los puntos de esta ronda.`, tone: 'danger' }
        : { text: `${who} sacó un ${p.card?.value} repetido y pierde la ronda.`, tone: 'danger' };
    case 'SEVEN_UNIQUE':
      return {
        text: `${isMe ? '¡Reuniste' : `¡${who} reunió`} 7 números distintos! +${SEVEN_BONUS} y termina la ronda.`,
        tone: 'success',
      };
    case 'PLAYER_STOOD':
      return isMe ? null : { text: `${who} se plantó.`, tone: 'info' };
    case 'FROZEN': {
      const by = p.byPlayerId === myId ? 'Tú' : nameOf(p.byPlayerId);
      if (isMe) return { text: `¡${by} te congeló! Pierdes tu turno en esta ronda.`, tone: 'danger' };
      return { text: `${by} congeló a ${who}.`, tone: 'warning' };
    }
    case 'MINUS_USED': {
      const by = p.byPlayerId === myId ? 'Tú' : nameOf(p.byPlayerId);
      const target = p.targetPlayerId === myId ? 'ti' : nameOf(p.targetPlayerId);
      if (p.targetPlayerId === myId && p.byPlayerId !== myId) return { text: `¡${by} usó Resta contra ti!`, tone: 'danger' };
      return { text: `${by} usó Resta contra ${target}.`, tone: 'warning' };
    }
    case 'TURN_SKIPPED':
      return isMe ? null : { text: `${who} está congelado y pierde su turno.`, tone: 'info' };
    case 'ROUND_STARTED':
      return { text: `Empieza la ronda ${p.round}.`, tone: 'info' };
    case 'ROUND_ENDED': {
      const bonus = (p.bonusTo ?? []).map((id) => (id === myId ? 'ti' : nameOf(id)));
      const extra = bonus.length ? ` Bono de +${ROUND_BONUS} para ${bonus.join(' y ')}.` : '';
      return { text: `Terminó la ronda ${p.round}.${extra}`, tone: 'success' };
    }
    default:
      return describeCommonEvent(event, { nameOf, myId });
  }
}

/** Mensajes para los errores propios de SixSeven. */
export const SIXSEVEN_ERROR_MESSAGES = {
  PLAYER_ALREADY_STOOD: 'Ya te plantaste en esta ronda.',
  PLAYER_FROZEN: 'Estás congelado: pierdes tu turno en esta ronda.',
  NO_FREEZE_AVAILABLE: 'No tienes una carta Freeze.',
  NO_MINUS_AVAILABLE: 'No tienes una carta Resta.',
  TARGET_NOT_ELIGIBLE: 'Ese jugador ya jugó su turno, ya está congelado o eres tú.',
  INVALID_TARGET: 'Ese jugador no es válido.',
};
