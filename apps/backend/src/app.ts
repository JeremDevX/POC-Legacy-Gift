import cors from "cors";
import express from "express";

import { healthRouter } from "./routes/health.route.js";
import { createSimulationRouter } from "./routes/simulation.route.js";
import {
  createSimulationRuntime,
  type SimulationRuntime,
} from "./services/simulation-runtime.service.js";

export function buildApp(
  runtime: SimulationRuntime = createSimulationRuntime(),
) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use("/api", healthRouter);
  app.use("/api/simulation", createSimulationRouter(runtime));

  return app;
}

export const app = buildApp();
