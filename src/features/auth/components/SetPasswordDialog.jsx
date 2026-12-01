import { useEffect, useRef, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import PasswordField from '../../../components/PasswordField/PasswordField.jsx';
import TextField from '../../../components/TextField/TextField.jsx';
import { setPassword } from '../../../services/authService.js';
import { getToken, saveStoredUser, getStoredUser } from '../../../services/authStorage.js';
import { PASSWORD_MIN } from '../utils/validateRegister.js';
import './SetPasswordDialog.css';

function validate({ password, confirmPassword }) {
  const errors = {};
  if (!password) errors.password = 'Ingresa una contraseña.';
  else if (password.length < PASSWORD_MIN || !/\d/.test(password)) {
    errors.password = `La contraseña debe tener mínimo ${PASSWORD_MIN} caracteres y al menos un número.`;
  }
  if (!confirmPassword) errors.confirmPassword = 'Confirma tu contraseña.';
  else if (password && confirmPassword !== password) errors.confirmPassword = 'Las contraseñas no coinciden.';
  return errors;
}

function errorMessage(err) {
  if (!err || err.status === 0) return 'No pudimos conectar con el servidor. Inténtalo de nuevo.';
  if (err.code === 'PASSWORD_ALREADY_SET' || err.status === 409) return 'Tu cuenta ya tiene contraseña.';
  if (err.status === 401) return 'Tu sesión venció. Cierra sesión y vuelve a entrar con Google.';
  return 'No se pudo guardar la contraseña. Inténtalo de nuevo.';
}

/**
 * Ventana para cuentas creadas con Google (sin contraseña): crea una contraseña con
 * POST /auth/set-password y muestra el código de recuperación que entrega el identity.
 * Es obligatoria: no se puede cerrar hasta crear la contraseña y confirmar que se guardó el código.
 * onDone(user): terminó (el usuario ya tiene contraseña).
 */
export default function SetPasswordDialog({ onDone }) {
  const [step, setStep] = useState('form'); // 'form' | 'code'
  const [values, setValues] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const passwordRef = useRef(null);

  useEffect(() => {
    passwordRef.current?.focus();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    setServerError('');
    try {
      const response = await setPassword(getToken(), values.password);
      const user = { ...getStoredUser(), ...response.user };
      saveStoredUser(user);
      setResult({ user, recoveryCode: response.recoveryCode });
      setStep('code');
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="confirm-dialog__overlay">
      <div className="set-password" role="dialog" aria-modal="true" aria-labelledby="set-password-title">
        {step === 'form' ? (
          <form onSubmit={handleSubmit} noValidate>
            <h2 className="set-password__title" id="set-password-title">
              Crea una contraseña
            </h2>
            <p className="set-password__text">
              Entraste con Google, así que tu cuenta todavía no tiene contraseña. Créala para poder entrar
              también con tu correo y recibir un <strong>código de recuperación</strong> por si la olvidas.
              Es necesario para continuar.
            </p>
            <div className="set-password__fields">
              <PasswordField
                ref={passwordRef}
                label="Contraseña"
                name="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={values.password}
                onChange={handleChange}
                hint="Mínimo 8 caracteres, con al menos un número."
                error={errors.password}
                disabled={loading}
              />
              <TextField
                label="Confirmar contraseña"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={values.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                disabled={loading}
              />
            </div>
            {serverError && (
              <p className="set-password__error" role="alert">
                {serverError}
              </p>
            )}
            <div className="set-password__actions">
              <Button type="submit" variant="primary" loading={loading}>
                {loading ? 'Guardando…' : 'Guardar contraseña'}
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <h2 className="set-password__title" id="set-password-title">
              ¡Contraseña creada!
            </h2>
            <p className="set-password__text">
              Este es tu <strong>código de recuperación</strong>. Lo necesitarás si olvidas tu contraseña.
              Guárdalo en un lugar seguro: no se volverá a mostrar.
            </p>
            <p className="set-password__code">{result.recoveryCode}</p>
            <label className="set-password__check">
              <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
              Ya guardé mi código de recuperación
            </label>
            <Button variant="primary" disabled={!saved} onClick={() => onDone?.(result.user)}>
              Continuar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
