import { useEffect } from 'react';
import Button from '../../../components/Button/Button.jsx';
import InviteCode from './InviteCode.jsx';
import PlayerList from './PlayerList.jsx';
import { useWaitingRoom } from '../hooks/useWaitingRoom.js';
import { getGameMode } from '../utils/gameModes.js';
import './RoomPanel.css';
import './WaitingRoom.css';

// Modos que ya tienen mesa de juego en el frontend.
const MODES_WITH_TABLE = new Set(['STOP99', 'SOLO', 'SIXSEVEN']);
const hasTable = (mode) => MODES_WITH_TABLE.has(mode);

/** Para el creador: explica qué falta para poder iniciar la partida. */
function getStartStatus({ room, participants, mode }) {
  const allReady = participants.every((p) => p.listo);
  const missing = mode.minPlayers - participants.length;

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
 * Sala de espera: código, jugadores y acciones.
 * - Creador (anfitrión): "Iniciar partida" cuando hay mínimo de jugadores y todos están listos.
 * - Visitante: "Marcar como listo" y luego espera a que el anfitrión inicie.
 * onLeft: el usuario salió de la sala (o volvió al inicio con la partida en curso).
 * onRoomClosed: la sala ya no existe en el Lobby.
 * onGameStarted({ gameId, mode }): la sala pasó a EN_CURSO; el Lobby ya creó la partida en el
 * Game Engine con gameId = id de la sala.
 */
export default function WaitingRoom({ roomId, userId, userName, onLeft, onRoomClosed, onGameStarted }) {
  const { room, participants, notFound, error, pendingAction, ready, start, leave } = useWaitingRoom(roomId, userId);

  useEffect(() => {
    if (notFound) onRoomClosed?.();
  }, [notFound, onRoomClosed]);

  // Cuando el anfitrión inicia, todos los jugadores pasan a la mesa (lo detecta el polling).
  const startedMode = room?.estado === 'EN_CURSO' ? room.modoJuego : null;
  useEffect(() => {
    if (startedMode && hasTable(startedMode)) onGameStarted?.({ gameId: roomId, mode: startedMode });
  }, [startedMode, roomId, onGameStarted]);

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
  const busy = pendingAction !== null;

  const handleLeave = async () => {
    if (await leave()) onLeft?.();
  };

  return (
    <div className="room-panel waiting-room">
      <p className="room-panel__eyebrow">
        {isCreator ? 'Sala creada' : 'Te uniste'} · {mode?.label ?? room.modoJuego}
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
              {hasTable(room.modoJuego)
                ? '¡La partida comenzó! Abriendo la mesa…'
                : `¡La partida comenzó! La mesa de ${mode?.label ?? room.modoJuego} todavía no está disponible.`}
            </p>
            <button type="button" className="room-panel__text-button" onClick={onLeft}>
              Volver al inicio
            </button>
          </>
        ) : (
          <>
            {isCreator ? (
              <HostActions room={room} participants={participants} mode={mode} onStart={start} pendingAction={pendingAction} />
            ) : (
              <GuestActions isReady={Boolean(me?.listo)} onReady={ready} pendingAction={pendingAction} />
            )}
            <button type="button" className="room-panel__text-button" onClick={handleLeave} disabled={busy}>
              {pendingAction === 'leave' ? 'Saliendo…' : isCreator ? 'Salir de la sala' : 'Abandonar sala'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Acciones del creador de la sala (anfitrión). */
function HostActions({ room, participants, mode, onStart, pendingAction }) {
  const { canStart, hint } = getStartStatus({ room, participants, mode });
  return (
    <>
      <Button
        variant="primary"
        onClick={onStart}
        loading={pendingAction === 'start'}
        disabled={!canStart || pendingAction !== null}
      >
        Iniciar partida
      </Button>
      <p className="room-panel__hint">{hint}</p>
    </>
  );
}

/** Acciones de un jugador que se unió (no puede iniciar la partida). */
function GuestActions({ isReady, onReady, pendingAction }) {
  if (!isReady) {
    return (
      <>
        <Button variant="primary" onClick={onReady} loading={pendingAction === 'ready'} disabled={pendingAction !== null}>
          Marcar como listo
        </Button>
        <p className="room-panel__hint">El anfitrión podrá iniciar la partida cuando todos estén listos.</p>
      </>
    );
  }
  return (
    <>
      <div className="waiting-room__status" role="status">
        <span className="waiting-room__pulse" aria-hidden="true" />
        Esperando a que el anfitrión inicie la partida…
      </div>
      <p className="room-panel__hint">Ya estás listo. La partida empezará cuando el anfitrión la inicie.</p>
    </>
  );
}