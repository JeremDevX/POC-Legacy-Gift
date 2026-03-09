import { Router } from "express";

import { createSimulationController } from "../controllers/simulation.controller.js";
import type { SimulationRuntime } from "../services/simulation-runtime.service.js";

export function createSimulationRouter(runtime: SimulationRuntime) {
  const simulationRouter = Router();
  const controller = createSimulationController(runtime);

  simulationRouter.get("/state", controller.getState);
  simulationRouter.get("/events", controller.getEvents);
  simulationRouter.post("/reset", controller.reset);
  simulationRouter.post("/seed", controller.seedScenario);
  simulationRouter.post("/tick", controller.workerTick);
  simulationRouter.post("/check-in", controller.recordCheckIn);
  simulationRouter.post(
    "/trusted-contact-response",
    controller.recordTrustedContactResponse,
  );
  simulationRouter.post("/provider-check", controller.runProviderCheck);
  simulationRouter.post("/provider-mode", controller.setProviderMode);

  return simulationRouter;
}
