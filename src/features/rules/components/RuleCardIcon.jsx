import './RuleCardIcon.css';

function ReverseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M5 9h12l-3-3" />
      <path d="M19 15H7l3 3" />
    </svg>
  );
}

function SkipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M6.5 17.5l11-11" />
    </svg>
  );
}

function StopSign() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <polygon points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11" fill="#e64b4f" stroke="#f4f5fb" strokeWidth="2" />
      <text x="18" y="23" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="13" fill="#f2f3fb">99</text>
    </svg>
  );
}

/** Mini carta para la lista de cartas especiales. icon: texto o 'reverse' | 'skip' | 'wheel' | 'stop'. */
export default function RuleCardIcon({ icon, color }) {
  let content;
  if (icon === 'reverse') content = <ReverseIcon />;
  else if (icon === 'skip') content = <SkipIcon />;
  else if (icon === 'stop') content = <StopSign />;
  else if (icon === 'wheel') content = <span className="rule-card-icon__wheel" />;
  else content = <span className="rule-card-icon__text">{icon}</span>;

  return (
    <span className={`rule-card-icon rule-card-icon--${color}`} aria-hidden="true">
      {content}
    </span>
  );
}
