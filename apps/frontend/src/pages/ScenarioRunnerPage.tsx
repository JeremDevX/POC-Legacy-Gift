import { HealthStatus } from "../components/HealthStatus";
import { useHealthCheck } from "../state/useHealthCheck";

export function ScenarioRunnerPage() {
  const healthState = useHealthCheck();

  return (
    <main
      style={{ fontFamily: "system-ui", maxWidth: 720, margin: "2rem auto" }}
    >
      <h1>LegacyGift POC</h1>
      <p>
        Phase 02 baseline: frontend concerns are separated by page, API, state,
        and component boundaries.
      </p>

      <HealthStatus state={healthState} />

      {/* TODO(PHASE-07): Replace this with scenario runner UI. */}
      {/* TODO(PHASE-08): Add mandatory scenario controls and replay actions. */}
    </main>
  );
}
