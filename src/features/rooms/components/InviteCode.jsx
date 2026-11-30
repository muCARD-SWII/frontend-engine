import { useEffect, useState } from 'react';
import { CheckIcon, CopyIcon } from '../../../components/Icons/Icons.jsx';
import './InviteCode.css';

/**
 * Copia texto al portapapeles. navigator.clipboard solo existe en https o en localhost;
 * si se abre la app por la IP de la red (http://192.168...), se usa el método antiguo.
 */
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) throw new Error('copy failed');
}

/** Caja con el código de invitación de la sala y un botón para copiarlo. */
export default function InviteCode({ code }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'copied' | 'failed'

  useEffect(() => {
    if (status === 'idle') return undefined;
    const timer = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const handleCopy = async () => {
    try {
      await copyText(code);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  const label = { idle: 'Copiar', copied: '¡Copiado!', failed: 'No se pudo copiar' }[status];

  return (
    <div className="invite-code">
      <div>
        <p className="invite-code__label">Código de invitación</p>
        <p className="invite-code__value">{code}</p>
      </div>
      <button type="button" className="invite-code__copy" onClick={handleCopy} aria-live="polite">
        {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
        <span>{label}</span>
      </button>
    </div>
  );
}