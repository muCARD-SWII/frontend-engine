import './Divider.css';

export default function Divider({ children }) {
  return (
    <div className="divider" role="separator">
      <span className="divider__text">{children}</span>
    </div>
  );
}
