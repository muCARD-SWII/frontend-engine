import { useEffect } from 'react';
import Button from '../../../components/Button/Button.jsx';
import InviteCode from './InviteCode.jsx';
import PlayerList from './PlayerList.jsx';
import { useWaitingRoom } from '../hooks/useWaitingRoom.js';
import { getGameMode } from '../utils/gameModes.js';
import './RoomPanel.css';
import './WaitingRoom.css';

/** Explica qué falta para poder iniciar la partida. */
function getStartStatus({ room, participants, isCreator, mode }) {
  const allReady = participants.every((p) => p.listo);
  const missing = mode.minPlayers - participants.length;

  if (!isCreator) {
    return { canStart: false, hint: 'Solo el creador de la sala puede iniciar la partida.' };
  }
  if (missing > 0) {
    return {
      canStart: false,
      hint: `Falta${missing > 1 ? 'n' : ''} ${missing} jugador${missing > 1 ? 'es' : ''} para el mínimo de ${mode.minPlayers}.`,
    };
  }
  if (!allReady) {
    return { canStart: false, hint: 'Esperando a que todos marquen "Listo".' };
  }
  return { canStart: room.estado === 'ESPERANDO', hint: 'Todo listo. ¡Ya puedes iniciar la partida!' };
}

/**
 * Sala de espera: código, jugadores y acciones (listo, iniciar, salir).
 * onLeft: el usuario salió de la sala (o volvió al inicio con la partida en curso).
 * onRoomClosed: la sala ya no existe en el Lobby.
 */
export default function WaitingRoom({ roomId, userId, userName, onLeft, onRoomClosed }) {
  const { room, participants, notFound, error, pendingAction, ready, start, leave } = useWaitingRoom(roomId, userId);

  useEffect(() => {
    if (notFound) onRoomClosed?.();
  }, [notFound, onRoomClosed]);

  if (!room) {
    return (
      <div className="room-panel waiting-room">
        {error ? (
          <p className="room-panel__alert" role="alert">
            {error}
          </p>
        ) : (
          <p className="waiting-room__loading">Cargando sala…</p>
        )}
      </div>
    );
  }

  const mode = getGameMode(room.modoJuego);
  const isCreator = room.creadorId === userId;
  const me = participants.find((p) => p.usuarioId === userId);
  const inProgress = room.estado !== 'ESPERANDO';
  const { canStart, hint } = getStartStatus({ room, participants, isCreator, mode });
  const busy = pendingAction !== null;

  const handleLeave = async () => {
    if (await leave()) onLeft?.();
  };

  return (
    <div className="room-panel waiting-room">
      <p className="room-panel__eyebrow">
        {isCreator ? 'Sala creada' : 'Sala'} · {mode?.label ?? room.modoJuego}
      </p>
      <h1 className="room-panel__title">Sala de espera</h1>

      <div className="waiting-room__code">
        <InviteCode code={room.codigo} />
      </div>

      <PlayerList
        participants={participants}
        capacity={room.capacidadMaxima}
        creatorId={room.creadorId}
        currentUserId={userId}
        currentUserName={userName}
      />

      <div className="waiting-room__actions">
        {error && (
          <p className="room-panel__alert" role="alert">
            {error}
          </p>
        )}

        {inProgress ? (
          <>
            <p className="room-panel__alert room-panel__alert--success" role="status">
              ¡La partida comenzó! La sala está en curso.
            </p>
            <button type="button" className="room-panel__text-button" onClick={onLeft}>
              Volver al inicio
            </button>
          </>
        ) : (
          <>
            {!isCreator && me && !me.listo ? (
              <>
                <Button variant="primary" onClick={ready} loading={pendingAction === 'ready'} disabled={busy}>
                  Estoy listo
                </Button>
                <p className="room-panel__hint">Marca que estás listo para que el creador pueda iniciar.</p>
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  onClick={start}
                  loading={pendingAction === 'start'}
                  disabled={!canStart || busy}
                >
                  Iniciar partida
                </Button>
                <p className="room-panel__hint">{hint}</p>
              </>
            )}
            <button type="button" className="room-panel__text-button" onClick={handleLeave} disabled={busy}>
              {pendingAction === 'leave' ? 'Saliendo…' : 'Salir de la sala'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}