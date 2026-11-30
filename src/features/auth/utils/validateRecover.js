import { validateEmail } from './validators.js';
import { PASSWORD_MIN } from './validateRegister.js';

const CODE_PATTERN = /^\d{6}$/; // el código de recuperación son 6 dígitos

/** Devuelve { email?, code?, newPassword?, confirmPassword? } con los errores. */
export function validateRecover({ email, code, newPassword, confirmPassword }) {
  const errors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!code.trim()) errors.code = 'Ingresa tu código de recuperación.';
  else if (!CODE_PATTERN.test(code.trim())) errors.code = 'El código tiene 6 dígitos.';

  if (!newPassword) {
    errors.newPassword = 'Ingresa la nueva contraseña.';
  } else if (newPassword.length < PASSWORD_MIN || !/\d/.test(newPassword)) {
    errors.newPassword = `La contraseña debe tener mínimo ${PASSWORD_MIN} caracteres y al menos un número.`;
  }

  if (!confirmPassword) errors.confirmPassword = 'Confirma la nueva contraseña.';
  else if (newPassword && confirmPassword !== newPassword) errors.confirmPassword = 'Las contraseñas no coinciden.';

  return errors;
}
