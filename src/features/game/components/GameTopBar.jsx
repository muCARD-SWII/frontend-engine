import CardFan from '../../auth/components/CardFan.jsx';
import { LogOutIcon } from '../../../components/Icons/Icons.jsx';
import './GameTopBar.css';

/** Barra superior de la mesa: marca, modo de juego, resumen y botón para abandonar. */
export default function GameTopBar({ modeLabel, summary, actionLabel = 'Abandonar partida', onAction }) {
  return (
    <header className="game-topbar">
      <div className="game-topbar__brand">
        <span className="game-topbar__fan" aria-hidden="true">
          <CardFan />
        </span>
        <span className="game-topbar__name">muCARD</span>
      </div>
      <span className="game-topbar__mode">{modeLabel}</span>
      {summary && <span className="game-topbar__summary">{summary}</span>}
      {onAction && (
        <button type="button" className="game-topbar__leave" onClick={onAction}>
          <LogOutIcon />
          <span>{actionLabel}</span>
        </button>
      )}
    </header>
  );
}
