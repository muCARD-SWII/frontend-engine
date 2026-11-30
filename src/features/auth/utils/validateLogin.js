const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // mismo patrón que el value object Email del backend

/** Devuelve un objeto { email?, password? } con los errores encontrados. */
export function validateLogin({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido (ej. nombre@correo.com).';
  }

  if (!password) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return errors;
}
