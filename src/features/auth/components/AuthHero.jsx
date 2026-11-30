import Logo from '../../../components/Logo/Logo.jsx';
import CardFan from './CardFan.jsx';
import './AuthHero.css';

const GAMES = ['Solo', 'SixSeven', 'Stop99'];

/** Panel izquierdo: logo, ilustración, titular y modos de juego. */
export default function AuthHero() {
  return (
    <section className="auth-hero">
      <Logo />

      <div className="auth-hero__illustration">
        <CardFan />
      </div>

      <div className="auth-hero__copy">
        <h2 className="auth-hero__title">Tres juegos, una sola mesa.</h2>
        <p className="auth-hero__text">
          Solo, SixSeven y Stop99 en un mismo lugar. Crea una sala, comparte el código y juega con tus
          amigos en tiempo real.
        </p>
        <ul className="auth-hero__chips">
          {GAMES.map((game) => (
            <li key={game} className="auth-hero__chip">
              {game}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
