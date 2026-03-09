import type { Request, Response } from "express";

import { sendHttpError } from "./http-error.js";
import type { SimulationRuntime } from "../services/simulation-runtime.service.js";
import {
  parseCheckInBody,
  parseProviderCheckBody,
  parseProviderModeBody,
  parseSeedScenarioBody,
  parseTrustedContactResponseBody,
  parseWorkerTickBody,
} from "../validators/simulation.validator.js";

export function createSimulationController(runtime: SimulationRuntime) {
  return {
    getEvents(_request: Request, response: Response) {
      try {
        response.json(runtime.getEvents());
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    getState(_request: Request, response: Response) {
      try {
        response.json(runtime.getState());
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    recordCheckIn(request: Request, response: Response) {
      try {
        response.json(runtime.recordCheckIn(parseCheckInBody(request.body)));
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    recordTrustedContactResponse(request: Request, response: Response) {
      try {
        response.json(
          runtime.recordTrustedContactResponse(
            parseTrustedContactResponseBody(request.body),
          ),
        );
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    reset(_request: Request, response: Response) {
      try {
        response.json(runtime.reset());
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    runProviderCheck(request: Request, response: Response) {
      try {
        response.json(
          runtime.runProviderCheck(parseProviderCheckBody(request.body)),
        );
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    seedScenario(request: Request, response: Response) {
      try {
        response.json(
          runtime.seedScenario(parseSeedScenarioBody(request.body).scenarioId),
        );
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    setProviderMode(request: Request, response: Response) {
      try {
        response.json(
          runtime.setProviderMode(parseProviderModeBody(request.body)),
        );
      } catch (error) {
        sendHttpError(response, error);
      }
    },
    workerTick(request: Request, response: Response) {
      try {
        response.json(runtime.workerTick(parseWorkerTickBody(request.body)));
      } catch (error) {
        sendHttpError(response, error);
      }
    },
  };
}
