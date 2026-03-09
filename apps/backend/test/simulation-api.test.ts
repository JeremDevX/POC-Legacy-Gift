import { describe, expect, it } from "vitest";
import type {
  RecordTrustedContactResponseDto,
  ResetSimulationResponseDto,
  RunProviderCheckResponseDto,
  SeedScenarioResponseDto,
  SetProviderModeResponseDto,
  SimulationEventsResponseDto,
  SimulationStateDto,
  WorkerTickResponseDto,
} from "@legacygift/shared";

import { createSimulationController } from "../src/controllers/simulation.controller.js";
import { createSimulationRuntime } from "../src/services/simulation-runtime.service.js";

describe("simulation API", () => {
  it("seeds and resets deterministic scenario state", () => {
    const api = createApi();

    const initialState = api.getState();
    expect(initialState.status).toBe(200);
    expect(initialState.body).toMatchObject({
      activeScenario: null,
      defaultProviderMode: "confirmed_signal",
      gifts: [],
      providerModes: {},
    });
    expect(initialState.body.availableScenarios).toHaveLength(7);

    const seeded = api.seed({
      scenarioId: "scenario-04",
    });
    expect(seeded.status).toBe(200);
    expect(seeded.body.state).toMatchObject({
      activeScenario: {
        id: "scenario-04",
        label: "Provider unavailable",
      },
      gifts: [
        {
          id: "gift-b-04",
          strategy: "strategy-b",
          status: "monitoring",
        },
      ],
      providerModes: {
        "gift-b-04": "unavailable",
      },
    });

    const reset = api.reset();
    expect(reset.status).toBe(200);
    expect(reset.body.state).toMatchObject({
      activeScenario: null,
      gifts: [],
      providerModes: {},
    });
  });

  it("rejects malformed and unknown payload values with a stable validation error shape", () => {
    const api = createApi();

    const invalidScenario = api.seed({
      scenarioId: "scenario-99",
    });
    expect(invalidScenario.status).toBe(400);
    expect(invalidScenario.body).toEqual({
      error: {
        code: "validation-error",
        message:
          "Field scenarioId must be one of: scenario-01, scenario-02, scenario-03, scenario-04, scenario-05, scenario-06, scenario-07.",
        details: {
          field: "scenarioId",
        },
      },
    });

    const unknownField = api.tick({
      at: "2026-03-10T20:00:00.000Z",
      extra: true,
    });
    expect(unknownField.status).toBe(400);
    expect(unknownField.body).toEqual({
      error: {
        code: "validation-error",
        message: "Unknown field extra.",
        details: {
          field: "extra",
        },
      },
    });
  });

  it("drives strategy A through worker escalation, quorum decisions, and idempotent replay", () => {
    const api = createApi();

    api.seed({
      scenarioId: "scenario-03",
    });

    const tick = api.tick({
      at: "2026-03-10T20:00:00.000Z",
    });
    expect(tick.status).toBe(200);
    expect(tick.body).toMatchObject({
      updatedGiftIds: ["gift-a-03"],
    });
    expect(tick.body.state.gifts[0]).toMatchObject({
      id: "gift-a-03",
      status: "quorum-pending",
    });

    const firstVote = api.trustedContactResponse({
      giftId: "gift-a-03",
      contactId: "contact-01",
      decision: "approved",
      at: "2026-03-10T20:05:00.000Z",
    });
    expect(firstVote.status).toBe(200);
    expect(firstVote.body).toMatchObject({
      changed: true,
      affectedGiftId: "gift-a-03",
    });
    expect(firstVote.body.state.gifts[0].status).toBe("quorum-pending");

    const replay = api.trustedContactResponse({
      giftId: "gift-a-03",
      contactId: "contact-01",
      decision: "approved",
      at: "2026-03-10T20:05:00.000Z",
    });
    expect(replay.status).toBe(200);
    expect(replay.body).toMatchObject({
      changed: false,
      affectedGiftId: "gift-a-03",
    });

    const secondVote = api.trustedContactResponse({
      giftId: "gift-a-03",
      contactId: "contact-02",
      decision: "approved",
      at: "2026-03-10T20:06:00.000Z",
    });
    expect(secondVote.status).toBe(200);
    expect(secondVote.body.state.gifts[0]).toMatchObject({
      id: "gift-a-03",
      status: "triggered",
      triggerAttempt: {
        finalStatus: "triggered",
        reasonCode: "quorum-reached",
      },
    });

    const events = api.getEvents();
    expect(events.status).toBe(200);
    expect(
      events.body.events.map((event: { type: string }) => event.type),
    ).toEqual([
      "check-in-overdue",
      "quorum-started",
      "quorum-response-recorded",
      "quorum-response-recorded",
      "gift-triggered",
    ]);
  });

  it("rejects trusted-contact responses outside quorum-pending state", () => {
    const api = createApi();

    api.seed({
      scenarioId: "scenario-01",
    });

    const response = api.trustedContactResponse({
      giftId: "gift-a-01",
      contactId: "contact-01",
      decision: "approved",
      at: "2026-03-10T10:00:00.000Z",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: "invalid-action",
        message: "Gift gift-a-01 is not waiting for trusted-contact quorum.",
        details: {
          giftId: "gift-a-01",
          status: "monitoring",
        },
      },
    });
  });

  it("supports provider-mode overrides and retries after provider-unavailable", () => {
    const api = createApi();

    api.seed({
      scenarioId: "scenario-04",
    });

    const unavailable = api.providerCheck({
      giftId: "gift-b-04",
      at: "2026-03-10T08:00:00.000Z",
    });
    expect(unavailable.status).toBe(200);
    expect(unavailable.body).toMatchObject({
      changed: true,
      affectedGiftId: "gift-b-04",
      providerResult: {
        mode: "unavailable",
        reasonCode: "provider-unavailable",
      },
    });
    expect(unavailable.body.state.gifts[0].status).toBe("provider-unavailable");

    const modeOverride = api.providerMode({
      giftId: "gift-b-04",
      mode: "confirmed_signal",
    });
    expect(modeOverride.status).toBe(200);
    expect(modeOverride.body).toMatchObject({
      changed: true,
      scope: "gift",
      affectedGiftId: "gift-b-04",
    });
    expect(modeOverride.body.state.providerModes).toEqual({
      "gift-b-04": "confirmed_signal",
    });

    const confirmed = api.providerCheck({
      giftId: "gift-b-04",
      at: "2026-03-10T09:00:00.000Z",
    });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.providerResult).toMatchObject({
      mode: "confirmed_signal",
      reasonCode: "provider-confirmed",
    });
    expect(confirmed.body.state.gifts[0]).toMatchObject({
      id: "gift-b-04",
      status: "triggered",
      civilStatusSignal: {
        mode: "confirmed_signal",
      },
      comparison: {
        latestReasonCode: "provider-confirmed",
      },
    });
  });
});

function createApi() {
  const controller = createSimulationController(createSimulationRuntime());

  return {
    getEvents: () =>
      invoke<SimulationEventsResponseDto>(
        controller.getEvents as unknown as (...args: unknown[]) => void,
      ),
    getState: () =>
      invoke<SimulationStateDto>(
        controller.getState as unknown as (...args: unknown[]) => void,
      ),
    providerCheck: (body: unknown) =>
      invoke<RunProviderCheckResponseDto>(
        controller.runProviderCheck as unknown as (...args: unknown[]) => void,
        body,
      ),
    providerMode: (body: unknown) =>
      invoke<SetProviderModeResponseDto>(
        controller.setProviderMode as unknown as (...args: unknown[]) => void,
        body,
      ),
    reset: () =>
      invoke<ResetSimulationResponseDto>(
        controller.reset as unknown as (...args: unknown[]) => void,
      ),
    seed: (body: unknown) =>
      invoke<SeedScenarioResponseDto>(
        controller.seedScenario as unknown as (...args: unknown[]) => void,
        body,
      ),
    tick: (body: unknown) =>
      invoke<WorkerTickResponseDto>(
        controller.workerTick as unknown as (...args: unknown[]) => void,
        body,
      ),
    trustedContactResponse: (body: unknown) =>
      invoke<RecordTrustedContactResponseDto>(
        controller.recordTrustedContactResponse as unknown as (
          ...args: unknown[]
        ) => void,
        body,
      ),
  };
}

function invoke<TBody>(handler: (...args: unknown[]) => void, body?: unknown) {
  const response = createMockResponse();
  handler({ body } as never, response as never);

  return {
    status: response.statusCode,
    body: response.body as TBody,
  };
}

type MockResponse = {
  body: unknown;
  json(payload: unknown): MockResponse;
  status(code: number): MockResponse;
  statusCode: number;
};

function createMockResponse(): MockResponse {
  return {
    statusCode: 200,
    body: undefined,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}
