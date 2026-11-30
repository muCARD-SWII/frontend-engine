import { validateEmail } from './validators.js';

export const NICKNAME_MIN = 3; // límites del nickname en identity-auth-service
export const NICKNAME_MAX = 20;
export const PASSWORD_MIN = 8;

/** Devuelve un objeto { nickname?, email?, password?, confirmPassword? } con los errores. */
export function validateRegister({ nickname, email, password, confirmPassword }) {
  const errors = {};

  const nick = nickname.trim();
  if (!nick) {
    errors.nickname = 'Ingresa tu apodo de juego.';
  } else if (nick.length < NICKNAME_MIN || nick.length > NICKNAME_MAX) {
    errors.nickname = `El apodo debe tener entre ${NICKNAME_MIN} y ${NICKNAME_MAX} caracteres.`;
  }

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) {
    errors.password = 'Ingresa una contraseña.';
  } else if (password.length < PASSWORD_MIN || !/\d/.test(password)) {
    errors.password = `La contraseña debe tener mínimo ${PASSWORD_MIN} caracteres y al menos un número.`;
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (password && confirmPassword !== password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}