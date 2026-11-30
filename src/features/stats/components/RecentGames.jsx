import Button from '../../../components/Button/Button.jsx';
import { getGameMode } from '../../rooms/utils/gameModes.js';
import { formatGameDate } from '../utils/format.js';
import './RecentGames.css';

function resultOf(game) {
  if (game.gano) return { key: 'win', label: 'Ganó' };
  if (game.abandono) return { key: 'left', label: 'Abandonó' };
  return { key: 'loss', label: 'Perdió' };
}

/** Tabla "Últimas partidas" con el botón "Ver más partidas". */
export default function RecentGames({ games, loading, error, hasMore, onLoadMore, modeLabel }) {
  return (
    <section className="stats-box recent-games" aria-labelledby="recent-games-title">
      <h2 className="stats-box__title" id="recent-games-title">
        Últimas partidas
      </h2>

      {error && (
        <p className="recent-games__message recent-games__message--error" role="alert">
          {error}
        </p>
      )}

      {!error && games.length === 0 && !loading && (
        <p className="recent-games__message">
          {modeLabel
            ? `Aún no has terminado ninguna partida de ${modeLabel}.`
            : 'Aún no has terminado ninguna partida. ¡Crea una sala o únete a una para empezar!'}
        </p>
      )}

      {games.length > 0 && (
        <div className="recent-games__scroll">
          <table className="recent-games__table">
            <thead>
              <tr>
                <th scope="col">Modo</th>
                <th scope="col">Resultado</th>
                <th scope="col">Posición</th>
                <th scope="col" className="recent-games__num">
                  Puntos
                </th>
                <th scope="col" className="recent-games__num">
                  Fecha
                </th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => {
                const mode = getGameMode(game.modoJuego);
                const result = resultOf(game);
                return (
                  <tr key={game.partidaId}>
                    <th scope="row">
                      <span className="recent-games__mode">
                        <span className={`recent-games__chip recent-games__chip--${mode?.color}`} aria-hidden="true" />
                        {mode?.label ?? game.modoJuego}
                      </span>
                    </th>
                    <td>
                      <span className={`recent-games__badge recent-games__badge--${result.key}`}>{result.label}</span>
                    </td>
                    <td>
                      {game.posicion}º de {game.totalJugadores}
                    </td>
                    <td className="recent-games__num">{game.puntaje ?? '—'}</td>
                    <td className="recent-games__num recent-games__date">
                      <time dateTime={game.fechaFin}>{formatGameDate(game.fechaFin)}</time>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {loading && games.length === 0 && <p className="recent-games__message">Cargando partidas…</p>}

      {hasMore && (
        <div className="recent-games__more">
          <Button variant="secondary" onClick={onLoadMore} loading={loading}>
            Ver más partidas
          </Button>
        </div>
      )}
    </section>
  );
}
