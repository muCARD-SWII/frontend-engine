// Código de invitación del Lobby: 6 caracteres del alfabeto de SalaService
// ("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", sin O, 0, I ni 1).

export const ROOM_CODE_LENGTH = 6;
const VALID_CODE = /^[A-HJ-NP-Z2-9]{6}$/;

/** Normaliza lo que escribe el usuario: mayúsculas, solo letras y números, máximo 6. */
export function normalizeRoomCode(value) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
}

/** Error del código o undefined si es válido. */
export function validateRoomCode(code) {
  if (!code) return 'Escribe el código de la sala.';
  if (code.length !== ROOM_CODE_LENGTH) return `El código tiene ${ROOM_CODE_LENGTH} caracteres.`;
  if (!VALID_CODE.test(code)) return 'El código no lleva las letras O ni I, ni los números 0 ni 1. Revísalo.';
  return undefined;
}