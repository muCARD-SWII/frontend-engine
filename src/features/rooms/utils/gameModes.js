// Modos de juego del Lobby (enum ModoJuego) con los límites de jugadores
// que aplica SalaService (minimoJugadores / maximoJugadores).
// SixSeven y Stop99 llegan hasta 4, el máximo que acepta el Game Engine.

export const GAME_MODES = [
  { id: 'SOLO', label: 'Solo', description: 'Quédate sin cartas primero.', color: 'red', minPlayers: 3, maxPlayers: 3 },
  { id: 'SIXSEVEN', label: 'SixSeven', description: 'Suma puntos sin repetir números.', color: 'blue', minPlayers: 2, maxPlayers: 4 },
  { id: 'STOP99', label: 'Stop99', description: 'No pases de 99 en la pila.', color: 'green', minPlayers: 2, maxPlayers: 4 },
];

export function getGameMode(id) {
  return GAME_MODES.find((mode) => mode.id === id) ?? null;
}

/** Ajusta un número de jugadores al rango permitido por el modo. */
export function clampPlayers(mode, value) {
  return Math.min(mode.maxPlayers, Math.max(mode.minPlayers, value));
}

/** Texto de ayuda del rango de jugadores. */
export function describePlayerRange(mode) {
  return mode.minPlayers === mode.maxPlayers
    ? `${mode.label} se juega con ${mode.minPlayers} jugadores.`
    : `Entre ${mode.minPlayers} y ${mode.maxPlayers} jugadores.`;
}