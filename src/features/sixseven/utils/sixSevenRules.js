// Reglas de SixSeven que el frontend usa para mostrar ayudas (el servidor es quien valida y puntúa).
// Tipos de carta del Game Engine: NUMBER, SECOND_CHANCE, FREEZE, MINUS, PLUS_N, TIMES_N.

export const SEVEN_BONUS = 15; // bono por 7 números distintos (SixSevenRules.SEVEN_BONUS)
export const ROUND_BONUS = 20; // bono al que más suma en la ronda (SixSevenRules.ROUND_BONUS)
export const UNIQUE_TO_WIN = 7;

/**
 * Puntaje del turno, igual que compute_turn_score del Game Engine:
 * suma de números y +n, multiplicada por cada ×n en el orden en que se robaron.
 */
export function turnScore(cards) {
  let total = cards
    .filter((c) => c.type === 'NUMBER' || c.type === 'PLUS_N')
    .reduce((sum, c) => sum + c.value, 0);
  for (const c of cards) {
    if (c.type === 'TIMES_N') total *= c.value;
  }
  return total;
}

/** Desglose legible del puntaje: "(12 + 3) × 2". */
export function scoreBreakdown(cards) {
  const numbers = cards.filter((c) => c.type === 'NUMBER').reduce((s, c) => s + c.value, 0);
  const plus = cards.filter((c) => c.type === 'PLUS_N').map((c) => c.value);
  const times = cards.filter((c) => c.type === 'TIMES_N').map((c) => c.value);
  let text = [numbers, ...plus].join(' + ');
  if (times.length) text = `${plus.length ? `(${text})` : text} × ${times.join(' × ')}`;
  return text;
}

/** Números distintos que ya tiene el jugador (para el objetivo de 7). */
export function uniqueNumbers(cards) {
  return [...new Set(cards.filter((c) => c.type === 'NUMBER').map((c) => c.value))].sort((a, b) => a - b);
}

export function hasCard(cards, type) {
  return cards.some((c) => c.type === type);
}

/** Estado de ronda del Game Engine → texto. */
export const ROUND_STATUS_LABEL = {
  PENDING: 'Por jugar',
  STOOD: 'Plantado',
  FROZEN: 'Congelado',
  BUSTED: 'Perdió la ronda',
};

/** Nombre de la carta para los avisos. */
export function cardLabel(card) {
  switch (card.type) {
    case 'NUMBER':
      return `un ${card.value}`;
    case 'SECOND_CHANCE':
      return 'Second Chance';
    case 'FREEZE':
      return 'Freeze';
    case 'MINUS':
      return 'Resta';
    case 'PLUS_N':
      return `+${card.value}`;
    case 'TIMES_N':
      return `×${card.value}`;
    default:
      return 'una carta';
  }
}
