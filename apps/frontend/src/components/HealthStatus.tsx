import type { BackendHealth } from "../api/health";

type HealthStatusProps = {
  state:
    | { kind: "loading" }
    | { kind: "ready"; health: BackendHealth }
    | { kind: "error"; message: string };
};

export function HealthStatus({ state }: HealthStatusProps) {
  if (state.kind === "loading") {
    return <p>Checking backend health...</p>;
  }

  if (state.kind === "ready") {
    return (
      <p>
        Backend status: <strong>{state.health.status}</strong> (
        {state.health.source})
      </p>
    );
  }

  return <p>Backend check failed: {state.message}</p>;
}
