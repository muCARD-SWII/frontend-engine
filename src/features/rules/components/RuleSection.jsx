import RuleCardIcon from './RuleCardIcon.jsx';
import './RuleSection.css';

/**
 * Caja de una sección de reglas.
 * section.type: 'text' (párrafo) | 'steps' (pasos numerados) | 'cards' (cartas especiales)
 * section.highlight: borde amarillo (caja destacada)
 */
export default function RuleSection({ section }) {
  return (
    <section className={`rule-section${section.highlight ? ' rule-section--highlight' : ''}`}>
      <h2 className="rule-section__title">{section.title}</h2>

      {section.type === 'text' && <p className="rule-section__text">{section.body}</p>}

      {section.type === 'steps' && (
        <ol className="rule-section__steps">
          {section.steps.map((step, i) => (
            <li key={i} className="rule-section__step">
              <span className="rule-section__number" aria-hidden="true">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}

      {section.type === 'cards' && (
        <ul className="rule-section__cards">
          {section.cards.map((card) => (
            <li key={card.title} className="rule-section__card">
              <RuleCardIcon icon={card.icon} color={card.color} />
              <span className="rule-section__card-text">
                <strong>{card.title}</strong>
                <span>{card.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
