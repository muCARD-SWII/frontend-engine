// Recuerda en el navegador la partida en curso ({ gameId, mode }), para volver a la
// mesa si el usuario recarga la página.

const GAME_KEY = 'mucard.game';

export function saveCurrentGame(game) {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(game));
  } catch {
    // almacenamiento no disponible
  }
}

export function getCurrentGame() {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCurrentGame() {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch {
    // nada que limpiar
  }
}
