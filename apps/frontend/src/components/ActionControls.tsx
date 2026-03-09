import type { SimulationFeedback } from "../state/simulation-runner";

type ActionControlsProps = {
  feedback: SimulationFeedback | null;
  pendingAction: string | null;
  onDismissFeedback(): void;
  onReset(): Promise<void>;
  onRunWorkerTick(): Promise<void>;
};

export function ActionControls({
  feedback,
  pendingAction,
  onDismissFeedback,
  onReset,
  onRunWorkerTick,
}: ActionControlsProps) {
  return (
    <section className="panel" aria-labelledby="control-panel-title">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Controls</p>
          <h2 id="control-panel-title">Global actions</h2>
        </div>
      </div>

      <div className="action-row">
        <button
          className="button button--secondary"
          disabled={Boolean(pendingAction)}
          onClick={() => void onReset()}
          type="button"
        >
          {pendingAction === "reset" ? "Resetting..." : "Reset simulation"}
        </button>
        <button
          className="button button--primary"
          disabled={Boolean(pendingAction)}
          onClick={() => void onRunWorkerTick()}
          type="button"
        >
          {pendingAction === "worker-tick" ? "Ticking..." : "Run worker tick"}
        </button>
      </div>

      {feedback ? (
        <output
          aria-live="polite"
          className={`feedback feedback--${feedback.tone}`}
        >
          <p>{feedback.message}</p>
          <button
            className="button button--ghost"
            onClick={onDismissFeedback}
            type="button"
          >
            Clear
          </button>
        </output>
      ) : (
        <p className="muted">
          Reset clears gifts and logs. Worker tick advances the deterministic
          strategy A workflow past the latest due timestamp.
        </p>
      )}
    </section>
  );
}
