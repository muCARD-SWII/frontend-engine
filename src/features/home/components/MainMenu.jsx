import { useState } from 'react';
import { BarChartIcon, HelpCircleIcon, LogInIcon, PlusSquareIcon } from '../../../components/Icons/Icons.jsx';
import './MainMenu.css';

const ITEMS = [
  { id: 'create', title: 'Crear sala', description: 'Elige el modo e invita a tus amigos', Icon: PlusSquareIcon },
  { id: 'join', title: 'Unirse a sala', description: 'Entra con un código de invitación', Icon: LogInIcon },
  { id: 'stats', title: 'Estadísticas', description: 'Partidas, victorias y racha actual', Icon: BarChartIcon },
  { id: 'rules', title: '¿Cómo jugar?', description: 'Reglas de cada modo de juego', Icon: HelpCircleIcon },
];

/**
 * Menú principal. La opción resaltada en amarillo es la que está bajo el ratón
 * (o con el foco del teclado); si no hay ninguna, se resalta `selected`
 * (por defecto "Crear sala").
 * onSelect(id) se llama al pulsar una opción.
 */
export default function MainMenu({ selected = 'create', onSelect }) {
  const [hovered, setHovered] = useState(null);
  const active = hovered ?? selected;

  return (
    <nav aria-label="Menú principal">
      <ul className="main-menu" onMouseLeave={() => setHovered(null)}>
        {ITEMS.map(({ id, title, description, Icon }) => (
          <li key={id}>
            <button
              type="button"
              className={`main-menu__item${active === id ? ' main-menu__item--active' : ''}`}
              onMouseEnter={() => setHovered(id)}
              onFocus={() => setHovered(id)}
              onBlur={() => setHovered(null)}
              onClick={() => onSelect?.(id)}
            >
              <span className="main-menu__icon">
                <Icon />
              </span>
              <span className="main-menu__text">
                <span className="main-menu__title">{title}</span>
                <span className="main-menu__description">{description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}