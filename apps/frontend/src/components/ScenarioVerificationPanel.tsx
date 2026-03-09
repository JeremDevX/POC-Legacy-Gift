import type { SimulationScenarioDto } from "@legacygift/shared";

import { StatusBadge } from "./StatusBadge";

type ScenarioVerificationPanelProps = {
  activeScenario: SimulationScenarioDto | null;
};

export function ScenarioVerificationPanel({
  activeScenario,
}: ScenarioVerificationPanelProps) {
  return (
    <section className="panel" aria-labelledby="scenario-verification-title">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Phase 08</p>
          <h2 id="scenario-verification-title">Scenario verification</h2>
        </div>
        {activeScenario ? (
          <StatusBadge tone="info">
            {activeScenario.expectedEndStatus}
          </StatusBadge>
        ) : (
          <StatusBadge tone="muted">Launch a scenario</StatusBadge>
        )}
      </div>

      {activeScenario ? (
        <div className="verification-grid">
          <article className="verification-card">
            <h3>{activeScenario.label}</h3>
            <p>{activeScenario.description}</p>
            <p className="muted">{activeScenario.id}</p>
          </article>

          <article className="verification-card">
            <h3>Expected observations</h3>
            <ul className="verification-list">
              {activeScenario.expectedKeyObservations.map((observation) => (
                <li key={observation}>{observation}</li>
              ))}
            </ul>
          </article>

          <article className="verification-card">
            <h3>Replay checks</h3>
            <ul className="verification-list">
              {activeScenario.expectedReplaySignals.map((signal) => (
                <li key={signal}>{signal}</li>
              ))}
            </ul>
          </article>
        </div>
      ) : (
        <p className="empty-state">
          Launch one of the seven scenarios to reveal its expected end state,
          key observations, and replay checks.
        </p>
      )}
    </section>
  );
}
