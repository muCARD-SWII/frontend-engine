import { useEffect, useRef, useState } from 'react';
import { PencilIcon } from '../../../components/Icons/Icons.jsx';
import { useUpdateNickname } from '../hooks/useUpdateNickname.js';
import { NICKNAME_MAX, validateNickname } from '../utils/nicknameErrors.js';
import './ProfileChip.css';

/**
 * Tarjeta con el avatar (inicial) y el nombre del jugador.
 * - "Ver perfil" (onClick) abre las estadísticas.
 * - El lápiz permite cambiar el apodo (PATCH /users/me); onNicknameChange(user) recibe el usuario actualizado.
 */
export default function ProfileChip({ name, onClick, onNicknameChange }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [fieldError, setFieldError] = useState('');
  const { submit, loading, error, clearError } = useUpdateNickname();
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEditing = () => {
    setValue(name);
    setFieldError('');
    clearError();
    setEditing(true);
  };

  const cancel = () => setEditing(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    const validation = validateNickname(value);
    setFieldError(validation ?? '');
    if (validation) return;
    if (value.trim() === name) {
      setEditing(false);
      return;
    }
    const user = await submit(value);
    if (user) {
      setEditing(false);
      onNicknameChange?.(user);
    }
  };

  const initial = ((editing ? value : name) || '?').trim().charAt(0).toUpperCase() || '?';
  const message = fieldError || error;

  if (editing) {
    return (
      <form className="profile-chip profile-chip--editing" onSubmit={handleSubmit} noValidate>
        <span className="profile-chip__avatar" aria-hidden="true">
          {initial}
        </span>
        <div className="profile-chip__edit">
          <label className="profile-chip__label" htmlFor="nickname-input">
            Nuevo apodo
          </label>
          <input
            ref={inputRef}
            id="nickname-input"
            className={`profile-chip__input${message ? ' profile-chip__input--error' : ''}`}
            value={value}
            maxLength={NICKNAME_MAX}
            onChange={(event) => {
              setValue(event.target.value);
              if (fieldError) setFieldError('');
            }}
            onKeyDown={(event) => event.key === 'Escape' && cancel()}
            disabled={loading}
            aria-invalid={message ? 'true' : undefined}
            aria-describedby="nickname-message"
          />
          <p id="nickname-message" className={message ? 'profile-chip__error' : 'profile-chip__hint'}>
            {message || 'Entre 3 y 20 caracteres. Tus estadísticas se conservan.'}
          </p>
          <div className="profile-chip__actions">
            <button type="submit" className="profile-chip__save" disabled={loading}>
              {loading ? 'Guardando…' : 'Guardar apodo'}
            </button>
            <button type="button" className="profile-chip__cancel" onClick={cancel} disabled={loading}>
              Cancelar
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="profile-chip">
      <button type="button" className="profile-chip__main" onClick={onClick}>
        <span className="profile-chip__avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="profile-chip__text">
          <span className="profile-chip__name">{name}</span>
          <span className="profile-chip__link">Ver perfil</span>
        </span>
      </button>
      <button type="button" className="profile-chip__edit-button" onClick={startEditing} aria-label="Editar apodo">
        <PencilIcon />
      </button>
    </div>
  );
}
