// Recuerda en el navegador la sala en la que está el usuario, para volver a la
// sala de espera si recarga la página (el Lobby no deja estar en dos salas activas).

const ROOM_KEY = 'mucard.roomId';

export function saveCurrentRoomId(roomId) {
  try {
    localStorage.setItem(ROOM_KEY, roomId);
  } catch {
    // almacenamiento no disponible
  }
}

export function getCurrentRoomId() {
  try {
    return localStorage.getItem(ROOM_KEY);
  } catch {
    return null;
  }
}

export function clearCurrentRoomId() {
  try {
    localStorage.removeItem(ROOM_KEY);
  } catch {
    // nada que limpiar
  }
}