import { useEffect, useState } from 'react';
import PageTopBar from '../../components/PageTopBar/PageTopBar.jsx';
import GameTabs from '../../features/rules/components/GameTabs.jsx';
import RulesHero from '../../features/rules/components/RulesHero.jsx';
import RuleSection from '../../features/rules/components/RuleSection.jsx';
import { RULES } from '../../features/rules/rulesContent.jsx';
import { getGameMode } from '../../features/rooms/utils/gameModes.js';
import './RulesPage.css';

/** Página "¿Cómo jugar?": las reglas cambian según el juego elegido en las pestañas. */
export default function RulesPage({ onBack }) {
  const [modeId, setModeId] = useState('SOLO');
  const mode = getGameMode(modeId);
  const rules = RULES[modeId];

  useEffect(() => {
    document.title = 'muCARD · ¿Cómo jugar?';
  }, []);

  return (
    <div className="rules-page">
      <PageTopBar onBack={onBack} />

      <main className="rules-page__content">
        <div className="rules-page__header">
          <div>
            <h1 className="rules-page__title">¿Cómo jugar?</h1>
            <p className="rules-page__subtitle">Elige un juego para ver sus reglas.</p>
          </div>
          <GameTabs value={modeId} onChange={setModeId} />
        </div>

        <div role="tabpanel" aria-label={`Reglas de ${mode.label}`}>
          <RulesHero mode={mode} rules={rules} />

          <div className="rules-page__grid">
            <div className="rules-page__column">
              {rules.left.map((section) => (
                <RuleSection key={section.title} section={section} />
              ))}
            </div>
            <div className="rules-page__column">
              {rules.right.map((section) => (
                <RuleSection key={section.title} section={section} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
