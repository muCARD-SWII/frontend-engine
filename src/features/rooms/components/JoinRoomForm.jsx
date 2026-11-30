import { useEffect, useRef, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import { CloseIcon } from '../../../components/Icons/Icons.jsx';
import ActiveRoomAlert from './ActiveRoomAlert.jsx';
import { useJoinRoom } from '../hooks/useJoinRoom.js';
import { normalizeRoomCode, ROOM_CODE_LENGTH, validateRoomCode } from '../utils/roomCode.js';
import './RoomPanel.css';
import './JoinRoomForm.css';

/**
 * Formulario "Unirse a sala" (POST /salas/unirseSala del Lobby).
 * onJoined(sala): se llama con el SalaRespuestaDTO de la sala a la que entró.
 * onClose: botón X.
 */
export default function JoinRoomForm({ userId, userName, onJoined, onClose }) {
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState('');
  const { submit, loading, error, inActiveRoom, clearError } = useJoinRoom();
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleChange = (event) => {
    setCode(normalizeRoomCode(event.target.value));
    if (fieldError) setFieldError('');
    if (error) clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const validationError = validateRoomCode(code);
    setFieldError(validationError ?? '');
    if (validationError) {
      inputRef.current?.focus();
      return;
    }

    join();
  };

  const join = async () => {
    const room = await submit({ codigo: code, usuarioId: userId, apodo: userName });
    if (room) onJoined?.(room);
  };

  const message = fieldError || (inActiveRoom ? '' : error);

  return (
    <form className="room-panel join-room" onSubmit={handleSubmit} noValidate>
      <header className="room-panel__header">
        <div>
          <h1 className="room-panel__title">Unirse a sala</h1>
          <p className="room-panel__subtitle">Escribe el código que te compartió el anfitrión de la sala.</p>
        </div>
        <button type="button" className="room-panel__close" onClick={onClose} aria-label="Cerrar">
          <CloseIcon />
        </button>
      </header>

      <section className="join-room__section">
        <label className="room-panel__label" htmlFor="room-code">
          Código de invitación
        </label>
        <div className={`join-room__code${message ? ' join-room__code--error' : ''}`}>
          <input
            ref={inputRef}
            id="room-code"
            className="join-room__input"
            name="codigo"
            value={code}
            onChange={handleChange}
            placeholder="BKX6JJ"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={message ? 'true' : undefined}
            aria-describedby="room-code-message"
            disabled={loading}
          />
        </div>
        <p
          id="room-code-message"
          className={message ? 'join-room__error' : 'join-room__hint'}
          role={message ? 'alert' : undefined}
        >
          {message || `${ROOM_CODE_LENGTH} caracteres, sin importar mayúsculas o minúsculas.`}
        </p>
      </section>

      {inActiveRoom && <ActiveRoomAlert userId={userId} actionLabel="unirme a esta" onLeft={join} />}

      <Button type="submit" variant="primary" loading={loading}>
        {loading ? 'Uniéndote…' : 'Unirse a sala'}
      </Button>
    </form>
  );
}