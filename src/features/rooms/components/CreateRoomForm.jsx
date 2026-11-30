import { useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import { CloseIcon } from '../../../components/Icons/Icons.jsx';
import ModeSelector from './ModeSelector.jsx';
import PlayerCountStepper from './PlayerCountStepper.jsx';
import ActiveRoomAlert from './ActiveRoomAlert.jsx';
import { useCreateRoom } from '../hooks/useCreateRoom.js';
import { clampPlayers, describePlayerRange, getGameMode } from '../utils/gameModes.js';
import './RoomPanel.css';
import './CreateRoomForm.css';

const DEFAULT_MODE = 'SIXSEVEN';
const DEFAULT_PLAYERS = 3;

/**
 * Formulario "Crear sala" (POST /salas/crearSala del Lobby).
 * onCreated(sala): se llama con el SalaRespuestaDTO de la sala creada.
 * onClose: botón X.
 */
export default function CreateRoomForm({ userId, userName, onCreated, onClose }) {
  const [modeId, setModeId] = useState(DEFAULT_MODE);
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const { submit, loading, error, inActiveRoom } = useCreateRoom();
  const mode = getGameMode(modeId);

  const handleModeChange = (nextId) => {
    setModeId(nextId);
    setPlayers((current) => clampPlayers(getGameMode(nextId), current));
  };

  const create = async () => {
    const room = await submit({ modoJuego: modeId, creadorId: userId, capacidadMaxima: players, apodo: userName });
    if (room) onCreated?.(room);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!loading) create();
  };

  return (
    <form className="room-panel create-room" onSubmit={handleSubmit}>
      <header className="room-panel__header">
        <div>
          <h1 className="room-panel__title">Crear sala</h1>
          <p className="room-panel__subtitle">
            Configura la partida. Después compartes el código con tus amigos.
          </p>
        </div>
        <button type="button" className="room-panel__close" onClick={onClose} aria-label="Cerrar">
          <CloseIcon />
        </button>
      </header>

      <section className="create-room__section">
        <p className="room-panel__label">Modo de juego</p>
        <ModeSelector value={modeId} onChange={handleModeChange} disabled={loading} />
      </section>

      <section className="create-room__section">
        <p className="room-panel__label">Número de jugadores</p>
        <PlayerCountStepper
          value={players}
          min={mode.minPlayers}
          max={mode.maxPlayers}
          onChange={(value) => setPlayers(clampPlayers(mode, value))}
          hint={describePlayerRange(mode)}
          disabled={loading}
        />
      </section>

      {inActiveRoom && <ActiveRoomAlert userId={userId} actionLabel="crear esta" onLeft={create} />}

      {error && !inActiveRoom && (
        <p className="room-panel__alert" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" variant="primary" loading={loading}>
        {loading ? 'Creando sala…' : 'Crear sala'}
      </Button>
    </form>
  );
}