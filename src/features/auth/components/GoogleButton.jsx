import { useEffect, useRef, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import { GoogleIcon } from '../../../components/Icons/Icons.jsx';
import { GOOGLE_CLIENT_ID } from '../../../config/env.js';
import { loginWithGoogle } from '../../../services/authService.js';
import { saveSession } from '../../../services/authStorage.js';
import { loadGoogleIdentity } from '../utils/googleIdentity.js';
import { getGoogleErrorMessage } from '../utils/googleErrorMessages.js';
import './GoogleButton.css';

/**
 * "Continuar con Google": muestra el botón oficial de Google (Google Identity Services).
 * Google entrega un ID token que se envía a POST /auth/google; con la respuesta { token, user }
 * se guarda la sesión igual que en el login normal.
 * onSuccess(session): se llama tras iniciar sesión.
 */
export default function GoogleButton({ onSuccess, disabled }) {
  const containerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'sending' | 'unavailable'
  const [error, setError] = useState('');

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;

    const handleCredential = async ({ credential }) => {
      setError('');
      setStatus('sending');
      try {
        const session = await loginWithGoogle(credential);
        saveSession(session);
        onSuccessRef.current?.(session);
      } catch (err) {
        if (!cancelled) setError(getGoogleErrorMessage(err));
      } finally {
        if (!cancelled) setStatus('ready');
      }
    };

    loadGoogleIdentity()
      .then((google) => {
        if (cancelled || !containerRef.current) return;
        google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleCredential });
        google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          locale: 'es',
          width: Math.min(400, containerRef.current.offsetWidth || 400),
        });
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('unavailable');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sin Client ID configurado (o si no carga Google) se deja el botón propio, deshabilitado.
  if (!GOOGLE_CLIENT_ID || status === 'unavailable') {
    return (
      <div className="google-button">
        <Button variant="light" icon={<GoogleIcon />} disabled>
          Continuar con Google
        </Button>
        <p className="google-button__note">
          {GOOGLE_CLIENT_ID
            ? 'No se pudo cargar el inicio de sesión con Google. Revisa tu conexión.'
            : 'El inicio de sesión con Google no está configurado (falta VITE_GOOGLE_CLIENT_ID).'}
        </p>
      </div>
    );
  }

  const busy = disabled || status === 'sending';

  return (
    <div className="google-button">
      <div
        ref={containerRef}
        className={`google-button__slot${busy ? ' google-button__slot--busy' : ''}`}
        aria-busy={status !== 'ready'}
      />
      {status === 'sending' && <p className="google-button__note">Entrando con Google…</p>}
      {error && (
        <p className="google-button__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
