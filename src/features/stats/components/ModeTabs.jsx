import './ModeTabs.css';

/** Pestañas General / Solo / SixSeven / Stop99. value: null (General) o el id del modo. */
export default function ModeTabs({ tabs, value, onChange }) {
  return (
    <div className="mode-tabs" role="tablist" aria-label="Filtrar por modo de juego">
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id ?? 'general'}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`mode-tabs__tab${selected ? ' mode-tabs__tab--selected' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
