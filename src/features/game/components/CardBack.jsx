import './CardBack.css';

/** Reverso de carta (mazo y cartas de los rivales). size: 'md' | 'sm' */
export default function CardBack({ size = 'md', className = '' }) {
  return (
    <span className={`card-back card-back--${size} ${className}`} aria-hidden="true">
      <span className="card-back__inner">μ</span>
    </span>
  );
}
