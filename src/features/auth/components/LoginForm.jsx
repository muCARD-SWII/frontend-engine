import { useRef, useState } from 'react';
import TextField from '../../../components/TextField/TextField.jsx';
import PasswordField from '../../../components/PasswordField/PasswordField.jsx';
import Button from '../../../components/Button/Button.jsx';
import Divider from '../../../components/Divider/Divider.jsx';
import GoogleButton from './GoogleButton.jsx';
import { useLogin } from '../hooks/useLogin.js';
import { validateLogin } from '../utils/validateLogin.js';
import './AuthForm.css';

/**
 * Formulario de inicio de sesión conectado a POST /auth/login de identity-auth-service.
 *
 * Props opcionales (para cuando existan las demás pantallas):
 *  - onSuccess(session): se llama con { token, user } tras iniciar sesión.
 *  - onForgotPassword, onCreateAccount: acciones de los enlaces secundarios.
 *  - El botón de Google también llama a onSuccess(session) al entrar.
 */
export default function LoginForm({ onSuccess, onForgotPassword, onCreateAccount }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const { submit, loading, error, session } = useLogin();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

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

    const errors = validateLogin(values);
    setFieldErrors(errors);
    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    const result = await submit(values);
    if (result) {
      setValues((prev) => ({ ...prev, password: '' }));
      onSuccess?.(result);
    }
  };

  return (
    <div className="auth-form">
      <header className="auth-form__header">
        <h1 className="auth-form__title">Inicia sesión</h1>
        <p className="auth-form__subtitle">Entra para elegir modo de juego y ver tu perfil.</p>
      </header>

      <form className="auth-form__form" onSubmit={handleSubmit} noValidate>
        <TextField
          ref={emailRef}
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tu_correo@ejemplo.com"
          value={values.email}
          onChange={handleChange}
          error={fieldErrors.email}
          disabled={loading}
        />

        <PasswordField
          ref={passwordRef}
          label="Contraseña"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={values.password}
          onChange={handleChange}
          error={fieldErrors.password}
          disabled={loading}
          labelAction={
            <button type="button" className="auth-form__link" onClick={onForgotPassword}>
              ¿Olvidaste tu contraseña?
            </button>
          }
        />

        {error && (
          <div className="auth-form__alert auth-form__alert--error" role="alert">
            {error}
          </div>
        )}

        {session && !error && (
          <div className="auth-form__alert auth-form__alert--success" role="status">
            ¡Hola, {session.user?.nickname}! Iniciaste sesión correctamente.
          </div>
        )}

        <Button type="submit" variant="primary" loading={loading}>
          {loading ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </Button>
      </form>

      <div className="auth-form__divider">
        <Divider>o continúa con</Divider>
      </div>

      <GoogleButton onSuccess={onSuccess} disabled={loading} />

      <p className="auth-form__footer">
        ¿Primera vez en muCARD?{' '}
        <button type="button" className="auth-form__link auth-form__link--strong" onClick={onCreateAccount}>
          Crear una cuenta
        </button>
      </p>
    </div>
  );
}