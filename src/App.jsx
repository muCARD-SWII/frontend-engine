import { useState } from 'react';
import LoginPage from './pages/LoginPage/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage/ForgotPasswordPage.jsx';
import HomePage from './pages/HomePage/HomePage.jsx';
import GamePage from './pages/GamePage/GamePage.jsx';
import StatsPage from './pages/StatsPage/StatsPage.jsx';
import RulesPage from './pages/RulesPage/RulesPage.jsx';
import { getStoredUser, hasValidSession } from './services/authStorage.js';
import { leaveRoom } from './services/lobbyService.js';
import { clearCurrentGame, getCurrentGame, saveCurrentGame } from './services/gameStorage.js';
import { clearCurrentRoomId } from './services/roomStorage.js';

// Navegación simple entre pantallas (sin librería de rutas por ahora).
const SCREENS = {
  LOGIN: 'login',
  REGISTER: 'register',
  FORGOT_PASSWORD: 'forgot-password',
  HOME: 'home',
  GAME: 'game',
  STATS: 'stats',
  RULES: 'rules',
};

function initialScreen() {
  if (!hasValidSession()) return SCREENS.LOGIN;
  return getCurrentGame() ? SCREENS.GAME : SCREENS.HOME;
}

export default function App() {
  // Con un token vigente se entra directo al inicio, o a la partida si había una abierta.
  const [screen, setScreen] = useState(initialScreen);
  const [game, setGame] = useState(getCurrentGame);

  const openGame = (nextGame) => {
    saveCurrentGame(nextGame);
    setGame(nextGame);
    setScreen(SCREENS.GAME);
  };

  const exitGame = () => {
    // Avisa al Lobby que el jugador dejó la sala (gameId = id de la sala). Normalmente ya lo libera
    // el evento de Kafka, pero si la mesa no llegó a conectarse (o Kafka no está) quedaría atrapado
    // en la sala EN_CURSO. Si la sala ya terminó o ya no está en ella, el error se ignora.
    const userId = getStoredUser()?.userId;
    if (game && userId) leaveRoom(game.gameId, userId).catch(() => {});
    clearCurrentGame();
    clearCurrentRoomId();
    setGame(null);
    setScreen(SCREENS.HOME);
  };

  if (screen === SCREENS.GAME && game) {
    return <GamePage key={game.gameId} game={game} onExit={exitGame} />;
  }
  if (screen === SCREENS.STATS) {
    return <StatsPage onBack={() => setScreen(SCREENS.HOME)} />;
  }
  if (screen === SCREENS.RULES) {
    return <RulesPage onBack={() => setScreen(SCREENS.HOME)} />;
  }
  if (screen === SCREENS.HOME || screen === SCREENS.GAME) {
    return (
      <HomePage
        onLoggedOut={() => setScreen(SCREENS.LOGIN)}
        onGameStarted={openGame}
        onOpenStats={() => setScreen(SCREENS.STATS)}
        onOpenRules={() => setScreen(SCREENS.RULES)}
      />
    );
  }
  if (screen === SCREENS.FORGOT_PASSWORD) {
    return <ForgotPasswordPage onGoToLogin={() => setScreen(SCREENS.LOGIN)} />;
  }
  if (screen === SCREENS.REGISTER) {
    return (
      <RegisterPage onGoToLogin={() => setScreen(SCREENS.LOGIN)} onLoginSuccess={() => setScreen(SCREENS.HOME)} />
    );
  }
  return (
    <LoginPage
      onCreateAccount={() => setScreen(SCREENS.REGISTER)}
      onForgotPassword={() => setScreen(SCREENS.FORGOT_PASSWORD)}
      onLoginSuccess={() => setScreen(SCREENS.HOME)}
    />
  );
}