// Reglas de Stop99 que el frontend usa para mostrar ayudas (el servidor es quien valida).
// Tipos de carta del Game Engine: NUMBER, SUBTRACT, REVERSE, DOUBLE_PLAY, STOP99.

export const MAX_TOTAL = 99;

/** Las cartas Stop99 nunca se juegan: se descartan solas al tener 4 en la mano. */
export function isPlayable(card) {
  return card.type !== 'STOP99';
}

/** Total de la pila después de jugar la carta (sin el límite de 99). */
export function totalAfter(card, total) {
  if (card.type === 'NUMBER') return total + card.value;
  if (card.type === 'SUBTRACT') return Math.max(0, total - card.value);
  return total;
}

/** true si jugar esa carta deja el total por encima de 99 (el jugador queda eliminado). */
export function wouldEliminate(card, total) {
  return isPlayable(card) && totalAfter(card, total) > MAX_TOTAL;
}

/** Nombre de la carta para los avisos ("un 7", "Resta −5", ...). */
export function cardLabel(card) {
  switch (card.type) {
    case 'NUMBER':
      return `un ${card.value}`;
    case 'SUBTRACT':
      return `Resta −${card.value}`;
    case 'REVERSE':
      return 'Reversa';
    case 'DOUBLE_PLAY':
      return 'Bota 2';
    case 'STOP99':
      return 'Stop99';
    default:
      return 'una carta';
  }
}

/** Texto accesible de la carta. */
export function cardAriaLabel(card) {
  switch (card.type) {
    case 'NUMBER':
      return `Número ${card.value}: suma ${card.value} a la pila`;
    case 'SUBTRACT':
      return `Resta ${card.value}: resta ${card.value} a la pila`;
    case 'REVERSE':
      return 'Reversa: invierte el orden de los turnos';
    case 'DOUBLE_PLAY':
      return 'Bota 2: el siguiente jugador juega 2 cartas';
    case 'STOP99':
      return 'Stop99: no se puede jugar';
    default:
      return 'Carta';
  }
}
