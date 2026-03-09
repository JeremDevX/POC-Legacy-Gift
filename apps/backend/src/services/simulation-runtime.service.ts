import type {
  CivilStatusProviderMode,
  RecordCheckInRequestDto,
  RecordCheckInResponseDto,
  RecordTrustedContactResponseDto,
  RecordTrustedContactResponseRequestDto,
  ResetSimulationResponseDto,
  RunProviderCheckRequestDto,
  RunProviderCheckResponseDto,
  ScenarioId,
  SeedScenarioResponseDto,
  SetProviderModeRequestDto,
  SetProviderModeResponseDto,
  SimulationEventsResponseDto,
  SimulationStateDto,
  WorkerTickRequestDto,
  WorkerTickResponseDto,
} from "@legacygift/shared";

import { createMockCivilStatusProvider } from "../adapters/mock-civil-status-provider.js";
import { recordTrustedContactResponse } from "./strategy-a.service.js";
import { recordCheckIn } from "./strategy-a.service.js";
import { runStrategyBProviderCheck } from "./strategy-b.service.js";
import { createInMemoryGiftStore } from "../store/gift-store.js";
import { runStrategyAWorkerTick } from "../worker/strategy-a-worker.js";
import { HttpError } from "../controllers/http-error.js";
import {
  buildSimulationEvents,
  buildSimulationState,
} from "./simulation-read.service.js";
import { buildScenarioSeed } from "./simulation-scenarios.service.js";

const DEFAULT_PROVIDER_MODE: CivilStatusProviderMode = "confirmed_signal";

export type SimulationRuntime = {
  getEvents(): SimulationEventsResponseDto;
  getState(): SimulationStateDto;
  recordCheckIn(input: RecordCheckInRequestDto): RecordCheckInResponseDto;
  recordTrustedContactResponse(
    input: RecordTrustedContactResponseRequestDto,
  ): RecordTrustedContactResponseDto;
  reset(): ResetSimulationResponseDto;
  runProviderCheck(
    input: RunProviderCheckRequestDto,
  ): RunProviderCheckResponseDto;
  seedScenario(scenarioId: ScenarioId): SeedScenarioResponseDto;
  setProviderMode(input: SetProviderModeRequestDto): SetProviderModeResponseDto;
  workerTick(input: WorkerTickRequestDto): WorkerTickResponseDto;
};

export function createSimulationRuntime(): SimulationRuntime {
  const store = createInMemoryGiftStore();
  let activeScenarioId: ScenarioId | null = null;
  let defaultProviderMode = DEFAULT_PROVIDER_MODE;
  let providerModes: Record<string, CivilStatusProviderMode> = {};

  const readState = (): SimulationStateDto =>
    buildSimulationState({
      activeScenarioId,
      defaultProviderMode,
      providerModes,
      store,
    });

  const resolveProvider = () =>
    createMockCivilStatusProvider({
      defaultMode: defaultProviderMode,
      modesByGiftId: providerModes,
    });

  return {
    getEvents() {
      return buildSimulationEvents(store);
    },
    getState() {
      return readState();
    },
    recordCheckIn(input) {
      const gift = getGiftOrThrow(store, input.giftId);
      assertStrategy(gift.strategy, "strategy-a", input.giftId, "check-in");

      if (gift.status === "triggered" || gift.status === "blocked") {
        throw new HttpError(
          409,
          "invalid-action",
          `Gift ${input.giftId} is already ${gift.status}.`,
          {
            giftId: input.giftId,
            status: gift.status,
          },
        );
      }

      const result = recordCheckIn(store, input);

      return {
        state: readState(),
        changed: result.changed,
        affectedGiftId: input.giftId,
      };
    },
    recordTrustedContactResponse(input) {
      const gift = getGiftOrThrow(store, input.giftId);
      assertStrategy(
        gift.strategy,
        "strategy-a",
        input.giftId,
        "trusted-contact-response",
      );

      if (gift.status !== "quorum-pending") {
        throw new HttpError(
          409,
          "invalid-action",
          `Gift ${input.giftId} is not waiting for trusted-contact quorum.`,
          {
            giftId: input.giftId,
            status: gift.status,
          },
        );
      }

      const contact = gift.trustedContacts.find(
        (trustedContact) => trustedContact.id === input.contactId,
      );

      if (!contact) {
        throw new HttpError(
          404,
          "contact-not-found",
          `Trusted contact ${input.contactId} does not exist for gift ${input.giftId}.`,
          {
            giftId: input.giftId,
            contactId: input.contactId,
          },
        );
      }

      if (
        contact.decision !== "pending" &&
        contact.decision !== input.decision
      ) {
        throw new HttpError(
          409,
          "invalid-action",
          `Trusted contact ${input.contactId} already responded with ${contact.decision}.`,
          {
            contactId: input.contactId,
            decision: contact.decision,
            giftId: input.giftId,
          },
        );
      }

      const result = recordTrustedContactResponse(store, input);

      return {
        state: readState(),
        changed: result.changed,
        affectedGiftId: input.giftId,
      };
    },
    reset() {
      store.reset();
      activeScenarioId = null;
      defaultProviderMode = DEFAULT_PROVIDER_MODE;
      providerModes = {};

      return {
        state: readState(),
      };
    },
    runProviderCheck(input) {
      const gift = getGiftOrThrow(store, input.giftId);
      assertStrategy(
        gift.strategy,
        "strategy-b",
        input.giftId,
        "provider-check",
      );

      if (gift.status === "triggered" || gift.status === "blocked") {
        throw new HttpError(
          409,
          "invalid-action",
          `Gift ${input.giftId} is already ${gift.status}.`,
          {
            giftId: input.giftId,
            status: gift.status,
          },
        );
      }

      const result = runStrategyBProviderCheck(store, resolveProvider(), input);

      return {
        state: readState(),
        changed: result.changed,
        affectedGiftId: input.giftId,
        providerResult: result.providerResult
          ? {
              provider: result.providerResult.provider,
              mode: result.providerResult.mode,
              outcome: result.providerResult.outcome,
              observedAt: result.providerResult.observedAt,
              reasonCode: result.providerResult.reasonCode,
              reliability: result.providerResult.reliability,
              responseDelayMs: result.providerResult.responseDelayMs,
              latencyMs: result.providerResult.latencyMs,
              uncertainty: result.providerResult.uncertainty,
              summary: result.providerResult.summary,
            }
          : undefined,
      };
    },
    seedScenario(scenarioId) {
      const seed = buildScenarioSeed(scenarioId);

      if (!seed) {
        throw new HttpError(
          404,
          "unknown-scenario",
          `Scenario ${scenarioId} does not exist.`,
          {
            scenarioId,
          },
        );
      }

      store.replaceAll(seed.records);
      activeScenarioId = scenarioId;
      defaultProviderMode = DEFAULT_PROVIDER_MODE;
      providerModes = { ...seed.providerModes };

      return {
        state: readState(),
      };
    },
    setProviderMode(input) {
      if (!input.giftId) {
        const changed = defaultProviderMode !== input.mode;
        defaultProviderMode = input.mode;

        return {
          state: readState(),
          changed,
          scope: "default",
        };
      }

      const gift = getGiftOrThrow(store, input.giftId);
      assertStrategy(
        gift.strategy,
        "strategy-b",
        input.giftId,
        "provider-mode",
      );
      const changed = providerModes[input.giftId] !== input.mode;
      providerModes = {
        ...providerModes,
        [input.giftId]: input.mode,
      };

      return {
        state: readState(),
        changed,
        scope: "gift",
        affectedGiftId: input.giftId,
      };
    },
    workerTick(input) {
      const result = runStrategyAWorkerTick(store, input);

      return {
        state: readState(),
        updatedGiftIds: result.updatedGifts.map((gift) => gift.gift.id),
      };
    },
  };
}

function getGiftOrThrow(
  store: ReturnType<typeof createInMemoryGiftStore>,
  giftId: string,
) {
  const gift = store.getGift(giftId);

  if (!gift) {
    throw new HttpError(
      404,
      "gift-not-found",
      `Gift ${giftId} does not exist.`,
      {
        giftId,
      },
    );
  }

  return gift;
}

function assertStrategy(
  actual: "strategy-a" | "strategy-b",
  expected: "strategy-a" | "strategy-b",
  giftId: string,
  action: string,
): void {
  if (actual !== expected) {
    throw new HttpError(
      409,
      "invalid-action",
      `Gift ${giftId} cannot accept ${action} because it uses ${actual}.`,
      {
        action,
        expectedStrategy: expected,
        giftId,
        strategy: actual,
      },
    );
  }
}
