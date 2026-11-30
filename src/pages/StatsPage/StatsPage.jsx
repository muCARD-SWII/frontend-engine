import { useEffect, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import CardFan from '../../features/auth/components/CardFan.jsx';
import ModeTabs from '../../features/stats/components/ModeTabs.jsx';
import StatCards from '../../features/stats/components/StatCards.jsx';
import ModeBreakdown from '../../features/stats/components/ModeBreakdown.jsx';
import RecentGames from '../../features/stats/components/RecentGames.jsx';
import { useMatchHistory, useStats } from '../../features/stats/hooks/useStats.js';
import { GAME_MODES, getGameMode } from '../../features/rooms/utils/gameModes.js';
import { getStoredUser } from '../../services/authStorage.js';
import './StatsPage.css';

const TABS = [{ id: null, label: 'General' }, ...GAME_MODES.map((m) => ({ id: m.id, label: m.label }))];

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

/**
 * Página de estadísticas del jugador. Pestañas: General (todos los modos) o un modo de juego;
 * las tarjetas y las últimas partidas cambian según la pestaña.
 */
export default function StatsPage({ onBack }) {
  const [user] = useState(getStoredUser);
  const [mode, setMode] = useState(null);
  const { stats, loading, error, reload } = useStats(user?.userId);
  const history = useMatchHistory(user?.userId, mode);

  useEffect(() => {
    document.title = 'muCARD · Estadísticas';
  }, []);

  const nickname = user?.nickname || 'Jugador';
  const modeInfo = getGameMode(mode);
  const cardsData = stats && (mode ? stats.porModo.find((m) => m.modoJuego === mode) : stats);

  return (
    <div className="stats-page">
      <header className="stats-page__topbar">
        <div className="stats-page__brand">
          <span className="stats-page__fan" aria-hidden="true">
            <CardFan />
          </span>
          <span className="stats-page__brand-name">muCARD</span>
        </div>
        <button type="button" className="stats-page__back" onClick={onBack}>
          <BackIcon />
          <span>Volver al inicio</span>
        </button>
      </header>

      <main className="stats-page__content">
        <div className="stats-page__header">
          <div className="stats-page__title-group">
            <span className="stats-page__avatar avatar--blue" aria-hidden="true">
              {nickname.trim().charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="stats-page__title">Estadísticas</h1>
              <p className="stats-page__subtitle">{nickname} · tu progreso en muCARD</p>
            </div>
          </div>
          <ModeTabs tabs={TABS} value={mode} onChange={setMode} />
        </div>

        {loading && !stats && <p className="stats-page__message">Cargando estadísticas…</p>}

        {error && (
          <div className="stats-page__error">
            <p role="alert">{error}</p>
            <Button variant="secondary" onClick={reload}>
              Reintentar
            </Button>
          </div>
        )}

        {cardsData && (
          <>
            <StatCards
              data={cardsData}
              playedDetail={modeInfo ? `Solo en ${modeInfo.label}` : 'En los tres modos'}
            />
            <div className="stats-page__grid">
              <ModeBreakdown porModo={stats.porModo} selected={mode} />
              <RecentGames
                games={history.games}
                loading={history.loading}
                error={history.error}
                hasMore={history.hasMore}
                onLoadMore={history.loadMore}
                modeLabel={modeInfo?.label}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
