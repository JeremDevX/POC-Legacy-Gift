import { ActionControls } from "../components/ActionControls";
import { EventJournalPanel } from "../components/EventJournalPanel";
import { ScenarioLauncherPanel } from "../components/ScenarioLauncherPanel";
import { SimulationStatePanel } from "../components/SimulationStatePanel";
import { ScenarioVerificationPanel } from "../components/ScenarioVerificationPanel";
import { StatusBadge } from "../components/StatusBadge";
import { useSimulationRunner } from "../state/simulation-runner";

export function ScenarioRunnerPage() {
  const simulationRunner = useSimulationRunner();
  const { state } = simulationRunner;

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero__meta">
          <StatusBadge tone="success">7 replayable scenarios</StatusBadge>
          <StatusBadge tone="info">Single-page comparator</StatusBadge>
          <StatusBadge tone="warning">
            Strategy B shows dependency risk
          </StatusBadge>
        </div>
        <div>
          <h1>LegacyGift scenario runner</h1>
          <p>
            Run a deterministic scenario, then compare timing, blockers,
            external dependency exposure, and event evidence without leaving the
            page.
          </p>
        </div>
      </section>

      {state.phase === "loading" && !state.simulation ? (
        <section className="panel">
          <p className="empty-state">Loading simulation state...</p>
        </section>
      ) : null}

      {state.phase === "error" && !state.simulation ? (
        <section className="panel">
          <div className="feedback feedback--error" role="alert">
            <p>{state.errorMessage}</p>
            <button
              className="button button--secondary"
              onClick={() => void simulationRunner.refresh()}
              type="button"
            >
              Retry
            </button>
          </div>
        </section>
      ) : null}

      {state.simulation ? (
        <div className="layout-grid">
          <ScenarioLauncherPanel
            activeScenario={state.simulation.state.activeScenario}
            onLaunch={simulationRunner.launchScenario}
            pendingAction={state.pendingAction}
            scenarios={state.simulation.state.availableScenarios}
          />
          <ScenarioVerificationPanel
            activeScenario={state.simulation.state.activeScenario}
          />
          <ActionControls
            feedback={state.feedback}
            onDismissFeedback={simulationRunner.clearFeedback}
            onReset={simulationRunner.reset}
            onRunWorkerTick={simulationRunner.runWorkerTick}
            pendingAction={state.pendingAction}
          />
          <SimulationStatePanel
            defaultProviderMode={state.simulation.state.defaultProviderMode}
            gifts={state.simulation.state.gifts}
            onCheckIn={simulationRunner.recordCheckIn}
            onProviderCheck={simulationRunner.runProviderCheck}
            onTrustedContactDecision={
              simulationRunner.recordTrustedContactDecision
            }
            pendingAction={state.pendingAction}
          />
          <EventJournalPanel
            events={state.simulation.events}
            pendingAction={state.pendingAction}
          />
        </div>
      ) : null}

      {state.errorMessage && state.simulation ? (
        <section className="panel">
          <div className="feedback feedback--error" role="alert">
            <p>{state.errorMessage}</p>
          </div>
        </section>
      ) : null}
    </main>
  );
}
