import { useState } from 'react';
import LoginPage from './pages/LoginPage/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage/RegisterPage.jsx';
import HomePage from './pages/HomePage/HomePage.jsx';
import { hasValidSession } from './services/authStorage.js';

// Navegación simple entre pantallas (sin librería de rutas por ahora).
const SCREENS = { LOGIN: 'login', REGISTER: 'register', HOME: 'home' };

export default function App() {
  // Si ya hay un token guardado y sin expirar, se entra directo al inicio.
  const [screen, setScreen] = useState(() => (hasValidSession() ? SCREENS.HOME : SCREENS.LOGIN));

  if (screen === SCREENS.HOME) {
    return <HomePage onLoggedOut={() => setScreen(SCREENS.LOGIN)} />;
  }
  if (screen === SCREENS.REGISTER) {
    return <RegisterPage onGoToLogin={() => setScreen(SCREENS.LOGIN)} />;
  }
  return (
    <LoginPage
      onCreateAccount={() => setScreen(SCREENS.REGISTER)}
      onLoginSuccess={() => setScreen(SCREENS.HOME)}
    />
  );
}