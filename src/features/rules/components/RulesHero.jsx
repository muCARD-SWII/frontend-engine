import './RulesHero.css';

/** Tarjeta principal: carta del color del juego, nombre, objetivo y datos clave. */
export default function RulesHero({ mode, rules }) {
  return (
    <section className="rules-hero">
      <span className={`rules-hero__card rules-hero__card--${mode.color}`} aria-hidden="true" />
      <div className="rules-hero__body">
        <h2 className="rules-hero__name">{mode.label}</h2>
        <p className="rules-hero__objective">
          <strong>Objetivo:</strong> {rules.objective}
        </p>
        <ul className="rules-hero__facts">
          {rules.facts.map((fact) => (
            <li key={fact.label} className="rules-hero__fact">
              <strong>{fact.value}</strong> {fact.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
