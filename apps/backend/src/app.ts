import cors from "cors";
import express from "express";

export const app = express();

export function buildHealthPayload() {
  return {
    status: "ok",
    source: "backend",
  };
}

app.use(cors());
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.status(200).json(buildHealthPayload());
});

// TODO(PHASE-03): Add domain state machine wiring.
// TODO(PHASE-04): Add check-in worker and escalation orchestration.
// TODO(PHASE-05): Plug civil status provider adapter.
// TODO(PHASE-06): Add simulation API endpoints.
