import type {
  ScenarioSummaryDto,
  SimulationScenarioDto,
} from "@legacygift/shared";

import { StatusBadge } from "./StatusBadge";

type ScenarioLauncherPanelProps = {
  activeScenario: SimulationScenarioDto | null;
  pendingAction: string | null;
  scenarios: ScenarioSummaryDto[];
  onLaunch(scenarioId: ScenarioSummaryDto["id"]): Promise<void>;
};

export function ScenarioLauncherPanel({
  activeScenario,
  pendingAction,
  scenarios,
  onLaunch,
}: ScenarioLauncherPanelProps) {
  return (
    <section className="panel" aria-labelledby="scenario-launcher-title">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Phase 08</p>
          <h2 id="scenario-launcher-title">Scenario launcher</h2>
        </div>
        {activeScenario ? (
          <StatusBadge tone="info">{`Active: ${activeScenario.label}`}</StatusBadge>
        ) : (
          <StatusBadge tone="muted">No active scenario</StatusBadge>
        )}
      </div>

      <div className="scenario-list">
        {scenarios.map((scenario) => {
          const isActive = activeScenario?.id === scenario.id;
          const isPending = pendingAction === `seed:${scenario.id}`;

          return (
            <article
              className={`scenario-card ${isActive ? "scenario-card--active" : ""}`}
              key={scenario.id}
            >
              <div className="scenario-card__header">
                <h3>{scenario.label}</h3>
                <StatusBadge
                  tone={
                    scenario.strategy === "strategy-a" ? "success" : "warning"
                  }
                >
                  {scenario.strategy === "strategy-a"
                    ? "Strategy A"
                    : "Strategy B"}
                </StatusBadge>
              </div>
              <p className="scenario-id">{scenario.id}</p>
              <p>{scenario.description}</p>
              <p className="muted">
                Expected end state: {scenario.expectedEndStatus}
              </p>
              <button
                className="button button--primary"
                disabled={Boolean(pendingAction)}
                onClick={() => void onLaunch(scenario.id)}
                type="button"
              >
                {isPending
                  ? "Launching..."
                  : isActive
                    ? "Reload scenario"
                    : "Launch"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
