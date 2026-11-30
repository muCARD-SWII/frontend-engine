import { useState } from 'react';
import LoginPage from './pages/LoginPage/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage/RegisterPage.jsx';

// Navegación simple entre pantallas mientras la app solo tiene login y registro.
const SCREENS = { LOGIN: 'login', REGISTER: 'register' };

export default function App() {
  const [screen, setScreen] = useState(SCREENS.LOGIN);

  if (screen === SCREENS.REGISTER) {
    return <RegisterPage onGoToLogin={() => setScreen(SCREENS.LOGIN)} />;
  }
  return <LoginPage onCreateAccount={() => setScreen(SCREENS.REGISTER)} />;
}
