import './PlayerList.css';

const AVATAR_COLORS = ['blue', 'red', 'green', 'yellow'];

/**
 * Lista de jugadores de la sala de espera.
 * El Lobby solo devuelve el usuarioId de cada participante (sin nickname), por eso
 * el usuario actual se muestra con su apodo y los demás como "Jugador N" (orden de llegada).
 */
export default function PlayerList({ participants, capacity, creatorId, currentUserId, currentUserName }) {
  const emptySlots = Math.max(0, capacity - participants.length);

  return (
    <section className="player-list">
      <div className="player-list__header">
        <p className="player-list__title">Jugadores</p>
        <p className="player-list__count">
          {participants.length} / {capacity}
        </p>
      </div>

      <ul className="player-list__items">
        {participants.map((player, index) => {
          const isMe = player.usuarioId === currentUserId;
          const name = isMe ? `${currentUserName} (tú)` : `Jugador ${index + 1}`;
          const initial = (isMe ? currentUserName : 'J').trim().charAt(0).toUpperCase();
          return (
            <li key={player.usuarioId} className="player-row">
              <span className={`player-row__avatar player-row__avatar--${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>
                {initial}
              </span>
              <span className="player-row__name">{name}</span>
              {player.usuarioId === creatorId && <span className="player-row__badge">Creador</span>}
              <span className={`player-row__status${player.listo ? ' player-row__status--ready' : ''}`}>
                {player.listo ? 'Listo' : 'No listo'}
              </span>
            </li>
          );
        })}

        {Array.from({ length: emptySlots }, (_, i) => (
          <li key={`empty-${i}`} className="player-row player-row--empty">
            <span className="player-row__avatar player-row__avatar--empty" aria-hidden="true" />
            <span className="player-row__name">Esperando jugador…</span>
          </li>
        ))}
      </ul>
    </section>
  );
}