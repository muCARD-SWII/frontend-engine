// Reglas de validación compartidas por los formularios de autenticación.

// Mismo patrón que el value object Email de identity-auth-service.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

/** Error del campo email o undefined si es válido. */
export function validateEmail(value) {
  if (!value.trim()) return 'Ingresa tu correo electrónico.';
  if (!isValidEmail(value)) return 'Ingresa un correo electrónico válido (ej. nombre@correo.com).';
  return undefined;
}