import { useState } from 'react';
import { leaveActiveRoom } from '../../../services/lobbyService.js';
import './ActiveRoomAlert.css';

/**
 * Aviso para "El usuario ya está en una sala activa": el Lobby todavía cuenta al jugador dentro de
 * otra sala (por ejemplo, una partida que se cerró sin avisar). Ofrece salir de ella
 * (DELETE /salas/salirSalaActiva) y luego llama a onLeft para reintentar.
 */
export default function ActiveRoomAlert({ userId, actionLabel, onLeft }) {
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');

  const handleLeave = async () => {
    setLeaving(true);
    setError('');
    try {
      await leaveActiveRoom(userId);
      onLeft?.();
    } catch {
      setError('No se pudo salir de la sala anterior. Inténtalo de nuevo.');
    } finally {
      setLeaving(false);
    }
  };

  return (
    <div className="active-room-alert" role="alert">
      <p className="active-room-alert__title">Sigues dentro de otra sala</p>
      <p className="active-room-alert__text">
        El servidor todavía te cuenta en una sala anterior (por ejemplo, una partida que se cerró mal).
        Sal de ella para continuar.
      </p>
      {error && <p className="active-room-alert__error">{error}</p>}
      <button type="button" className="active-room-alert__button" onClick={handleLeave} disabled={leaving}>
        {leaving ? 'Saliendo…' : `Salir de esa sala y ${actionLabel}`}
      </button>
    </div>
  );
}
