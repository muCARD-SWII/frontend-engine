import { useRef, useState } from 'react';
import TextField from '../../../components/TextField/TextField.jsx';
import PasswordField from '../../../components/PasswordField/PasswordField.jsx';
import Button from '../../../components/Button/Button.jsx';
import { useRecoverPassword } from '../hooks/useRecoverPassword.js';
import { validateRecover } from '../utils/validateRecover.js';
import './AuthForm.css';

const INITIAL_VALUES = { email: '', code: '', newPassword: '', confirmPassword: '' };
const FIELD_ORDER = ['email', 'code', 'newPassword', 'confirmPassword'];

/**
 * "¿Olvidaste tu contraseña?": correo + código de recuperación + nueva contraseña (POST /auth/recover).
 * Al terminar muestra el nuevo código de recuperación (el anterior ya no sirve).
 * onGoToLogin: volver a iniciar sesión.
 */
export default function RecoverPasswordForm({ onGoToLogin }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const { submit, loading, error, result } = useRecoverPassword();

  const refs = {
    email: useRef(null),
    code: useRef(null),
    newPassword: useRef(null),
    confirmPassword: useRef(null),
  };

  const handleChange = (event) => {
    const { name } = event.target;
    const value = name === 'code' ? event.target.value.replace(/\D/g, '').slice(0, 6) : event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const errors = validateRecover(values);
    setFieldErrors(errors);
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    const response = await submit(values);
    if (response) setValues(INITIAL_VALUES);
  };

  if (result) {
    return (
      <div className="auth-form">
        <header className="auth-form__header">
          <h1 className="auth-form__title">¡Contraseña cambiada!</h1>
          <p className="auth-form__subtitle">Ya puedes iniciar sesión con tu nueva contraseña.</p>
        </header>

        {result.newRecoveryCode && (
          <div className="auth-form__alert auth-form__alert--success" role="status">
            <p className="auth-form__alert-title">Tu nuevo código de recuperación</p>
            <p className="auth-form__alert-text">
              <strong className="auth-form__code">{result.newRecoveryCode}</strong>. El código anterior ya no
              sirve. Guarda este en un lugar seguro: no se volverá a mostrar.
            </p>
          </div>
        )}

        <Button variant="primary" onClick={onGoToLogin}>
          Ir a iniciar sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="auth-form auth-form--compact">
      <header className="auth-form__header">
        <h1 className="auth-form__title">Recupera tu contraseña</h1>
        <p className="auth-form__subtitle">
          Usa el código de recuperación de 6 dígitos que te dimos al crear tu cuenta.
        </p>
      </header>

      <form className="auth-form__form" onSubmit={handleSubmit} noValidate>
        <TextField
          ref={refs.email}
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          value={values.email}
          onChange={handleChange}
          error={fieldErrors.email}
          disabled={loading}
        />

        <TextField
          ref={refs.code}
          label="Código de recuperación"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={values.code}
          onChange={handleChange}
          error={fieldErrors.code}
          disabled={loading}
        />

        <PasswordField
          ref={refs.newPassword}
          label="Nueva contraseña"
          name="newPassword"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.newPassword}
          onChange={handleChange}
          hint="Mínimo 8 caracteres, con al menos un número."
          error={fieldErrors.newPassword}
          disabled={loading}
        />

        <TextField
          ref={refs.confirmPassword}
          label="Confirmar nueva contraseña"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          disabled={loading}
        />

        {error && (
          <div className="auth-form__alert auth-form__alert--error" role="alert">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" loading={loading}>
          {loading ? 'Cambiando contraseña…' : 'Cambiar contraseña'}
        </Button>
      </form>

      <p className="auth-form__footer">
        ¿Te acordaste?{' '}
        <button type="button" className="auth-form__link auth-form__link--strong" onClick={onGoToLogin}>
          Inicia sesión
        </button>
      </p>
    </div>
  );
}
