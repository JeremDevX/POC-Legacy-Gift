import type { GiftStore } from "../store/gift-store.js";
import {
  type StrategyAWorkflowResult,
  workerTick,
} from "../services/strategy-a.service.js";

export type WorkerTickInput = {
  at: string;
};

export type WorkerTickResult = {
  at: string;
  updatedGifts: StrategyAWorkflowResult[];
};

export function runStrategyAWorkerTick(
  store: GiftStore,
  input: WorkerTickInput,
): WorkerTickResult {
  return {
    at: input.at,
    updatedGifts: workerTick(store, input),
  };
}
