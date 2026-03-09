import { describe, expect, it } from "vitest";

import type {
  SimulationEventDto,
  SimulationGiftDto,
  SimulationStateDto,
} from "@legacygift/shared";
import {
  deriveCheckInAt,
  deriveNextWorkerTickAt,
  deriveProviderCheckAt,
  deriveTrustedContactDecisionAt,
  sortSimulationEvents,
} from "./simulation-runner";

describe("simulation runner helpers", () => {
  it("ticks just after the latest actionable strategy A timestamp", () => {
    const state = {
      activeScenario: null,
      availableScenarios: [],
      defaultProviderMode: "confirmed_signal",
      gifts: [
        createGift({
          escalationStartedAt: "2026-03-10T10:00:00.000Z",
          id: "gift-a-01",
          nextCheckInDueAt: "2026-03-10T09:00:00.000Z",
          strategy: "strategy-a",
        }),
        createGift({
          id: "gift-a-02",
          nextCheckInDueAt: "2026-03-10T12:00:00.000Z",
          strategy: "strategy-a",
        }),
      ],
      providerModes: {},
    } satisfies SimulationStateDto;

    expect(deriveNextWorkerTickAt(state)).toBe("2026-03-10T12:01:00.000Z");
  });

  it("advances overdue gifts past the quorum grace window on the next tick", () => {
    const state = {
      activeScenario: null,
      availableScenarios: [],
      defaultProviderMode: "confirmed_signal",
      gifts: [
        createGift({
          checkInPolicy: {
            gracePeriodHours: 12,
            intervalDays: 1,
            quorumRequired: 2,
          },
          id: "gift-a-03",
          nextCheckInDueAt: "2026-03-10T08:00:00.000Z",
          status: "check-in-overdue",
          strategy: "strategy-a",
        }),
      ],
      providerModes: {},
    } satisfies SimulationStateDto;

    expect(deriveNextWorkerTickAt(state)).toBe("2026-03-10T20:01:00.000Z");
  });

  it("keeps monitoring check-ins before the deadline and recovery after it", () => {
    expect(
      deriveCheckInAt(
        createGift({
          id: "gift-a-01",
          nextCheckInDueAt: "2026-03-10T09:00:00.000Z",
          status: "monitoring",
          strategy: "strategy-a",
        }),
      ),
    ).toBe("2026-03-10T08:59:00.000Z");

    expect(
      deriveCheckInAt(
        createGift({
          id: "gift-a-02",
          nextCheckInDueAt: "2026-03-10T09:00:00.000Z",
          status: "check-in-overdue",
          strategy: "strategy-a",
        }),
      ),
    ).toBe("2026-03-10T09:01:00.000Z");
  });

  it("derives provider and trusted-contact timestamps from visible workflow state", () => {
    expect(
      deriveProviderCheckAt(
        createGift({
          civilStatusSignal: {
            latencyMs: 10,
            mode: "delayed_signal",
            observedAt: "2026-03-10T12:00:00.000Z",
            outcome: "pending",
            provider: "mock-registry",
            reasonCode: "provider-pending",
            reliability: "low",
            responseDelayMs: 5_000,
            summary: "Waiting",
            uncertainty: "Registry feed lag",
          },
          id: "gift-b-01",
          strategy: "strategy-b",
        }),
      ),
    ).toBe("2026-03-10T12:01:00.000Z");

    expect(
      deriveTrustedContactDecisionAt(
        createGift({
          escalationStartedAt: "2026-03-10T08:00:00.000Z",
          id: "gift-a-03",
          strategy: "strategy-a",
        }),
      ),
    ).toBe("2026-03-10T08:01:00.000Z");
  });

  it("keeps event ordering stable for the journal", () => {
    const events = [
      createEvent({
        at: "2026-03-10T10:00:00.000Z",
        giftId: "gift-b-02",
        sequence: 2,
      }),
      createEvent({
        at: "2026-03-10T10:00:00.000Z",
        giftId: "gift-a-01",
        sequence: 3,
      }),
      createEvent({
        at: "2026-03-10T09:00:00.000Z",
        giftId: "gift-b-02",
        sequence: 1,
      }),
    ];

    expect(sortSimulationEvents(events).map((event) => event.giftId)).toEqual([
      "gift-b-02",
      "gift-a-01",
      "gift-b-02",
    ]);
  });
});

function createGift(
  overrides: Partial<SimulationGiftDto> &
    Pick<SimulationGiftDto, "id" | "strategy">,
): SimulationGiftDto {
  return {
    comparison: {
      blockingCount: 0,
      externalDependencyCount: 0,
      latestDecisionSource: "none",
      pendingDecisionCount: 0,
      stepCount: 0,
      strategy: overrides.strategy,
    },
    ...overrides,
    status: overrides.status ?? "monitoring",
    trustedContacts: overrides.trustedContacts ?? [],
  };
}

function createEvent(
  overrides: Partial<SimulationEventDto> &
    Pick<SimulationEventDto, "at" | "giftId" | "sequence">,
): SimulationEventDto {
  return {
    ...overrides,
    source: overrides.source ?? "system",
    status: overrides.status ?? "monitoring",
    strategy: overrides.strategy ?? "strategy-a",
    type: overrides.type ?? "check-in-reported",
  };
}
