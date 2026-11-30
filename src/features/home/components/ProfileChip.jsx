import './ProfileChip.css';

/** Tarjeta con el avatar (inicial) y el nombre del jugador. */
export default function ProfileChip({ name, onClick }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();

  return (
    <button type="button" className="profile-chip" onClick={onClick}>
      <span className="profile-chip__avatar" aria-hidden="true">
        {initial}
      </span>
      <span className="profile-chip__text">
        <span className="profile-chip__name">{name}</span>
        <span className="profile-chip__link">Ver perfil</span>
      </span>
    </button>
  );
}