import { useEffect, useState } from "react";

import { checkBackendHealth, type BackendHealth } from "./api/health";

type HealthViewState =
  | { kind: "loading" }
  | { kind: "ready"; health: BackendHealth }
  | { kind: "error"; message: string };

export function App() {
  const [healthState, setHealthState] = useState<HealthViewState>({
    kind: "loading",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadHealth() {
      try {
        const health = await checkBackendHealth();

        if (!cancelled) {
          setHealthState({
            kind: "ready",
            health,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setHealthState({
            kind: "error",
            message: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }
    }

    void loadHealth();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main
      style={{ fontFamily: "system-ui", maxWidth: 720, margin: "2rem auto" }}
    >
      <h1>LegacyGift POC</h1>
      <p>Phase 01 baseline: React frontend is connected to Express backend.</p>

      {healthState.kind === "loading" ? (
        <p>Checking backend health...</p>
      ) : null}
      {healthState.kind === "ready" ? (
        <p>
          Backend status: <strong>{healthState.health.status}</strong> (
          {healthState.health.source})
        </p>
      ) : null}
      {healthState.kind === "error" ? (
        <p>Backend check failed: {healthState.message}</p>
      ) : null}

      {/* TODO(PHASE-07): Replace this with scenario runner UI. */}
      {/* TODO(PHASE-08): Add mandatory scenario controls and replay actions. */}
    </main>
  );
}
