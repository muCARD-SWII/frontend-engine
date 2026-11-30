const percentFormat = new Intl.NumberFormat('es', { maximumFractionDigits: 1 });
const dayFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false });

/** Porcentaje con un decimal como máximo: 40 → "40%", 40.476 → "40,5%". */
export function formatPercent(wins, played) {
  const value = played ? (wins * 100) / played : 0;
  return `${percentFormat.format(value)}%`;
}

export function percentValue(wins, played) {
  return played ? (wins * 100) / played : 0;
}

/** "30 nov · 08:40" */
export function formatGameDate(iso) {
  const date = new Date(iso);
  return `${dayFormat.format(date).replace('.', '')} · ${timeFormat.format(date)}`;
}

/** "1 derrota" / "3 derrotas" */
export function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
