/**
 * Orden de los próximos turnos, igual que TurnOrder del Game Engine:
 * los jugadores activos en orden de asiento, empezando por el del turno actual
 * y avanzando según `direction` (1 o -1). Al final van los eliminados y los que salieron.
 */
export function getTurnQueue(players, currentTurn, direction = 1) {
  const active = players.filter((p) => p.status === 'ACTIVE');
  const out = players.filter((p) => p.status !== 'ACTIVE');
  const start = active.findIndex((p) => p.playerId === currentTurn);
  if (start === -1) return [...active, ...out];

  const n = active.length;
  const ordered = active.map((_, k) => active[(((start + direction * k) % n) + n) % n]);
  return [...ordered, ...out];
}

const AVATAR_COLORS = ['blue', 'red', 'green', 'yellow'];

/** Color del avatar según el asiento (mismo orden que en la sala de espera). */
export function seatColor(players, playerId) {
  const index = players.findIndex((p) => p.playerId === playerId);
  return AVATAR_COLORS[Math.max(0, index) % AVATAR_COLORS.length];
}

export function initialOf(name) {
  return (name || '?').trim().charAt(0).toUpperCase();
}
