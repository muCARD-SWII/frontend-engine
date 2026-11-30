import { useEffect, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import GameTopBar from '../../features/game/components/GameTopBar.jsx';
import Stop99Game from '../../features/stop99/components/Stop99Game.jsx';
import SoloGame from '../../features/solo/components/SoloGame.jsx';
import SixSevenGame from '../../features/sixseven/components/SixSevenGame.jsx';
import { getGameMode } from '../../features/rooms/utils/gameModes.js';
import { getStoredUser } from '../../services/authStorage.js';
import './GamePage.css';

/**
 * Pantalla de la partida. game: { gameId, mode } (gameId = id de la sala del Lobby).
 * Cada modo de juego tiene su mesa (Stop99, Solo y SixSeven).
 */
export default function GamePage({ game, onExit }) {
  const [user] = useState(getStoredUser);
  const label = getGameMode(game.mode)?.label ?? game.mode;

  useEffect(() => {
    document.title = `muCARD · ${label}`;
  }, [label]);

  if (game.mode === 'STOP99' && user) {
    return <Stop99Game gameId={game.gameId} user={user} onExit={onExit} />;
  }
  if (game.mode === 'SOLO' && user) {
    return <SoloGame gameId={game.gameId} user={user} onExit={onExit} />;
  }
  if (game.mode === 'SIXSEVEN' && user) {
    return <SixSevenGame gameId={game.gameId} user={user} onExit={onExit} />;
  }

  return (
    <div className="game-page">
      <GameTopBar modeLabel={label} actionLabel="Salir" onAction={onExit} />
      <div className="game-page__message">
        <h1>La mesa de {label} todavía no está disponible</h1>
        <p>La partida ya existe en el servidor de juego, pero esta pantalla aún no se ha construido.</p>
        <Button variant="primary" onClick={onExit}>
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
