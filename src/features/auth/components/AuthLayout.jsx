import AuthHero from './AuthHero.jsx';
import './AuthLayout.css';

/** Estructura compartida de las pantallas de autenticación: panel izquierdo + formulario. */
export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <AuthHero />
      <section className="auth-layout__panel">{children}</section>
    </main>
  );
}