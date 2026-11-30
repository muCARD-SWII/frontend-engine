import Button from '../../../components/Button/Button.jsx';
import { CloseIcon } from '../../../components/Icons/Icons.jsx';
import { getGameMode } from '../../rooms/utils/gameModes.js';
import { useStats } from '../hooks/useStats.js';
import '../../rooms/components/RoomPanel.css';
import './StatsPanel.css';

const dateFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function StatCard({ label, value, detail, highlight = false }) {
  return (
    <div className={`stats-card${highlight ? ' stats-card--highlight' : ''}`}>
      <span className="stats-card__label">{label}</span>
      <span className="stats-card__value">{value}</span>
      {detail && <span className="stats-card__detail">{detail}</span>}
    </div>
  );
}

/**
 * Panel "Estadísticas": partidas jugadas, victorias, % de victorias, racha actual y mejor racha,
 * el resumen por modo de juego y las últimas partidas.
 */
export default function StatsPanel({ userId, onClose }) {
  const { stats, history, loading, error, reload } = useStats(userId);

  return (
    <div className="room-panel stats-panel">
      <header className="room-panel__header">
        <div>
          <h1 className="room-panel__title">Estadísticas</h1>
          <p className="room-panel__subtitle">Tus partidas, victorias y racha actual.</p>
        </div>
        <button type="button" className="room-panel__close" onClick={onClose} aria-label="Cerrar">
          <CloseIcon />
        </button>
      </header>

      {loading && !stats && <p className="stats-panel__message">Cargando estadísticas…</p>}

      {error && (
        <div className="stats-panel__error">
          <p className="room-panel__alert" role="alert">
            {error}
          </p>
          <Button variant="secondary" onClick={reload}>
            Reintentar
          </Button>
        </div>
      )}

      {stats && (
        <>
          <section className="stats-panel__cards" aria-label="Resumen">
            <StatCard label="Partidas" value={stats.partidasJugadas} detail={`${stats.derrotas} derrota${stats.derrotas === 1 ? '' : 's'}`} />
            <StatCard label="Victorias" value={stats.victorias} detail={`${stats.porcentajeVictorias}% de victorias`} />
            <StatCard
              label="Racha actual"
              value={stats.rachaActual}
              detail={`Mejor racha: ${stats.mejorRacha}`}
              highlight={stats.rachaActual > 0}
            />
          </section>

          <section className="stats-panel__section">
            <p className="room-panel__label">Por modo de juego</p>
            <table className="stats-table">
              <thead>
                <tr>
                  <th scope="col">Modo</th>
                  <th scope="col">Partidas</th>
                  <th scope="col">Victorias</th>
                  <th scope="col">% victorias</th>
                </tr>
              </thead>
              <tbody>
                {stats.porModo.map((row) => {
                  const mode = getGameMode(row.modoJuego);
                  return (
                    <tr key={row.modoJuego}>
                      <th scope="row">
                        <span className={`stats-table__chip stats-table__chip--${mode?.color}`} aria-hidden="true" />
                        {mode?.label ?? row.modoJuego}
                      </th>
                      <td>{row.partidasJugadas}</td>
                      <td>{row.victorias}</td>
                      <td>{row.partidasJugadas ? `${row.porcentajeVictorias}%` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className="stats-panel__section">
            <p className="room-panel__label">Últimas partidas</p>
            {history.length === 0 ? (
              <p className="stats-panel__empty">
                Aún no has terminado ninguna partida. ¡Crea una sala o únete a una para empezar!
              </p>
            ) : (
              <ul className="stats-history">
                {history.map((game) => {
                  const mode = getGameMode(game.modoJuego);
                  return (
                    <li key={game.partidaId} className="stats-history__item">
                      <span className={`stats-history__result stats-history__result--${game.gano ? 'win' : 'loss'}`}>
                        {game.gano ? 'Victoria' : 'Derrota'}
                      </span>
                      <span className="stats-history__text">
                        <span className="stats-history__mode">{mode?.label ?? game.modoJuego}</span>
                        <span className="stats-history__detail">
                          {game.posicion}° de {game.totalJugadores}
                          {game.puntaje != null && ` · ${game.puntaje} pts`}
                        </span>
                      </span>
                      <time className="stats-history__date" dateTime={game.fechaFin}>
                        {dateFormat.format(new Date(game.fechaFin))}
                      </time>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
