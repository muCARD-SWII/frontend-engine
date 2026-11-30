import { useRef, useState } from 'react';
import TextField from '../../../components/TextField/TextField.jsx';
import PasswordField from '../../../components/PasswordField/PasswordField.jsx';
import Button from '../../../components/Button/Button.jsx';
import Divider from '../../../components/Divider/Divider.jsx';
import GoogleButton from './GoogleButton.jsx';
import { useRegister } from '../hooks/useRegister.js';
import { validateRegister, NICKNAME_MAX } from '../utils/validateRegister.js';
import './AuthForm.css';

const INITIAL_VALUES = { nickname: '', email: '', password: '', confirmPassword: '' };
const FIELD_ORDER = ['nickname', 'email', 'password', 'confirmPassword'];

/**
 * Formulario de registro conectado a POST /auth/register de identity-auth-service.
 *
 * Props opcionales:
 *  - onSuccess(result): se llama con { token, user, recoveryCode } tras crear la cuenta.
 *  - onGoToLogin: acción del enlace "Inicia sesión".
 *  - onGoogleLogin(session): se llama si entra con el botón de Google.
 */
export default function RegisterForm({ onSuccess, onGoToLogin, onGoogleLogin }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const { submit, loading, error, result } = useRegister();

  const refs = {
    nickname: useRef(null),
    email: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const errors = validateRegister(values);
    setFieldErrors(errors);
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    const response = await submit(values);
    if (response) {
      setValues(INITIAL_VALUES);
      onSuccess?.(response);
    }
  };

  return (
    <div className="auth-form auth-form--compact">
      <header className="auth-form__header">
        <h1 className="auth-form__title">Crea tu cuenta</h1>
        <p className="auth-form__subtitle">Elige cómo te verán en la mesa y empieza a jugar.</p>
      </header>

      <form className="auth-form__form" onSubmit={handleSubmit} noValidate>
        <TextField
          ref={refs.nickname}
          label="Apodo de juego"
          name="nickname"
          autoComplete="nickname"
          placeholder="El Rey del +4"
          maxLength={NICKNAME_MAX}
          value={values.nickname}
          onChange={handleChange}
          hint="Es el nombre que verán los demás jugadores."
          error={fieldErrors.nickname}
          disabled={loading}
        />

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

        <PasswordField
          ref={refs.password}
          label="Contraseña"
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.password}
          onChange={handleChange}
          hint="Mínimo 8 caracteres, con al menos un número."
          error={fieldErrors.password}
          disabled={loading}
        />

        <TextField
          ref={refs.confirmPassword}
          label="Confirmar contraseña"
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

        {result && !error && (
          <div className="auth-form__alert auth-form__alert--success" role="status">
            <p className="auth-form__alert-title">¡Cuenta creada, {result.user?.nickname}!</p>
            {result.recoveryCode && (
              <p className="auth-form__alert-text">
                Tu código de recuperación es{' '}
                <strong className="auth-form__code">{result.recoveryCode}</strong>. Guárdalo en un lugar
                seguro: lo necesitarás si olvidas tu contraseña y no se volverá a mostrar.
              </p>
            )}
          </div>
        )}

        <Button type="submit" variant="primary" loading={loading}>
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>

      <div className="auth-form__divider">
        <Divider>o regístrate con</Divider>
      </div>

      <GoogleButton onSuccess={onGoogleLogin} disabled={loading} />

      <p className="auth-form__footer">
        ¿Ya tienes cuenta?{' '}
        <button type="button" className="auth-form__link auth-form__link--strong" onClick={onGoToLogin}>
          Inicia sesión
        </button>
      </p>
    </div>
  );
}