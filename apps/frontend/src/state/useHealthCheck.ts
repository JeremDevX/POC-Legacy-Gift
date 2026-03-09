import { useEffect, useState } from "react";

import { checkBackendHealth, type BackendHealth } from "../api/health";

type HealthViewState =
  | { kind: "loading" }
  | { kind: "ready"; health: BackendHealth }
  | { kind: "error"; message: string };

export function useHealthCheck(): HealthViewState {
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

  return healthState;
}
