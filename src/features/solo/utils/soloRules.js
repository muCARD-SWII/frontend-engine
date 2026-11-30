// Reglas de Solo que el frontend usa para ayudar al jugador (el servidor es quien valida).
// Tipos de carta del Game Engine: NUMBER, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR.

export const SOLO_COLORS = [
  { id: 'red', label: 'Rojo', adjective: 'rojo' },
  { id: 'blue', label: 'Azul', adjective: 'azul' },
  { id: 'green', label: 'Verde', adjective: 'verde' },
  { id: 'yellow', label: 'Amarillo', adjective: 'amarillo' },
];

export function colorInfo(id) {
  return SOLO_COLORS.find((c) => c.id === id) ?? null;
}

export function isWild(card) {
  return card.type === 'WILD' || card.type === 'WILD_DRAW_FOUR';
}

/**
 * Igual que SoloRules._is_playable del Game Engine: comodín, mismo color que el actual,
 * mismo número (sobre un número) o mismo símbolo (salto sobre salto, +2 sobre +2, ...).
 */
export function isPlayable(card, topCard, currentColor) {
  if (isWild(card) || card.color === currentColor) return true;
  if (card.type === 'NUMBER') return topCard.type === 'NUMBER' && card.value === topCard.value;
  return card.type === topCard.type;
}

/** Nombre de la carta para los avisos ("un 7 rojo", "+2 azul", "Cambio de color", ...). */
export function cardLabel(card) {
  const color = colorInfo(card.color)?.adjective ?? '';
  switch (card.type) {
    case 'NUMBER':
      return `un ${card.value} ${color}`;
    case 'SKIP':
      return `un Salto ${color}`;
    case 'REVERSE':
      return `un Cambio de sentido ${color}`;
    case 'DRAW_TWO':
      return `un +2 ${color}`;
    case 'WILD':
      return 'un Cambio de color';
    case 'WILD_DRAW_FOUR':
      return 'un +4';
    default:
      return 'una carta';
  }
}

/** Texto accesible de la carta. */
export function cardAriaLabel(card) {
  const color = colorInfo(card.color)?.adjective ?? '';
  switch (card.type) {
    case 'NUMBER':
      return `${card.value} ${color}`;
    case 'SKIP':
      return `Salto de turno ${color}`;
    case 'REVERSE':
      return `Cambio de sentido ${color}`;
    case 'DRAW_TWO':
      return `Más 2 ${color}: el siguiente roba 2 y pierde el turno`;
    case 'WILD':
      return 'Comodín cambio de color';
    case 'WILD_DRAW_FOUR':
      return 'Comodín más 4: cambia el color y el siguiente roba 4';
    default:
      return 'Carta';
  }
}
