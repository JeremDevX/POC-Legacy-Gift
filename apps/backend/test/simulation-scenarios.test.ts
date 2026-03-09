import { describe, expect, it } from "vitest";
import type {
  DomainReasonCode,
  GiftStatus,
  ScenarioId,
  SimulationEventDto,
  SimulationGiftDto,
} from "@legacygift/shared";

import { createSimulationRuntime } from "../src/services/simulation-runtime.service.js";

type ScenarioExpectation = {
  expectedEventTypes: SimulationEventDto["type"][];
  expectedExternalDependencyCount: number;
  expectedReasonCode: DomainReasonCode;
  expectedStatus: GiftStatus;
  expectedUncertainty?: string;
  giftId: string;
  run(runtime: ReturnType<typeof createSimulationRuntime>): void;
  scenarioId: ScenarioId;
};

const SCENARIO_EXPECTATIONS: readonly ScenarioExpectation[] = [
  {
    scenarioId: "scenario-01",
    giftId: "gift-a-01",
    expectedStatus: "monitoring",
    expectedReasonCode: "check-in-reported",
    expectedExternalDependencyCount: 0,
    expectedEventTypes: ["check-in-reported"],
    run(runtime) {
      runtime.recordCheckIn({
        at: "2026-03-10T07:59:00.000Z",
        giftId: "gift-a-01",
      });
    },
  },
  {
    scenarioId: "scenario-02",
    giftId: "gift-a-02",
    expectedStatus: "monitoring",
    expectedReasonCode: "check-in-recovered",
    expectedExternalDependencyCount: 0,
    expectedEventTypes: [
      "check-in-overdue",
      "quorum-started",
      "check-in-reported",
    ],
    run(runtime) {
      runtime.workerTick({
        at: "2026-03-10T20:00:00.000Z",
      });
      runtime.recordCheckIn({
        at: "2026-03-10T20:05:00.000Z",
        giftId: "gift-a-02",
      });
    },
  },
  {
    scenarioId: "scenario-03",
    giftId: "gift-a-03",
    expectedStatus: "triggered",
    expectedReasonCode: "quorum-reached",
    expectedExternalDependencyCount: 0,
    expectedEventTypes: [
      "check-in-overdue",
      "quorum-started",
      "quorum-response-recorded",
      "quorum-response-recorded",
      "gift-triggered",
    ],
    run(runtime) {
      runtime.workerTick({
        at: "2026-03-10T20:00:00.000Z",
      });
      runtime.recordTrustedContactResponse({
        at: "2026-03-10T20:05:00.000Z",
        contactId: "contact-01",
        decision: "approved",
        giftId: "gift-a-03",
      });
      runtime.recordTrustedContactResponse({
        at: "2026-03-10T20:06:00.000Z",
        contactId: "contact-02",
        decision: "approved",
        giftId: "gift-a-03",
      });
    },
  },
  {
    scenarioId: "scenario-04",
    giftId: "gift-b-04",
    expectedStatus: "provider-unavailable",
    expectedReasonCode: "provider-unavailable",
    expectedExternalDependencyCount: 3,
    expectedEventTypes: [
      "provider-check-requested",
      "provider-result-received",
      "provider-unavailable",
    ],
    expectedUncertainty:
      "Registry maintenance window prevents any match verification.",
    run(runtime) {
      runtime.runProviderCheck({
        at: "2026-03-10T08:00:00.000Z",
        giftId: "gift-b-04",
      });
    },
  },
  {
    scenarioId: "scenario-05",
    giftId: "gift-b-05",
    expectedStatus: "blocked",
    expectedReasonCode: "provider-ambiguous",
    expectedExternalDependencyCount: 3,
    expectedEventTypes: [
      "provider-check-requested",
      "provider-result-received",
      "gift-blocked",
    ],
    expectedUncertainty:
      "Several registry entries partially match the monitored identity.",
    run(runtime) {
      runtime.runProviderCheck({
        at: "2026-03-10T08:00:00.000Z",
        giftId: "gift-b-05",
      });
    },
  },
  {
    scenarioId: "scenario-06",
    giftId: "gift-b-06",
    expectedStatus: "provider-pending",
    expectedReasonCode: "provider-pending",
    expectedExternalDependencyCount: 2,
    expectedEventTypes: [
      "provider-check-requested",
      "provider-result-received",
    ],
    expectedUncertainty: "Recent registry updates remain pending publication.",
    run(runtime) {
      runtime.runProviderCheck({
        at: "2026-03-10T08:00:00.000Z",
        giftId: "gift-b-06",
      });
    },
  },
  {
    scenarioId: "scenario-07",
    giftId: "gift-b-07",
    expectedStatus: "triggered",
    expectedReasonCode: "provider-confirmed",
    expectedExternalDependencyCount: 3,
    expectedEventTypes: [
      "provider-check-requested",
      "provider-result-received",
      "gift-triggered",
    ],
    run(runtime) {
      runtime.runProviderCheck({
        at: "2026-03-10T08:00:00.000Z",
        giftId: "gift-b-07",
      });
    },
  },
] as const;

describe("simulation scenarios", () => {
  it.each(SCENARIO_EXPECTATIONS)(
    "replays $scenarioId deterministically with the expected outcome",
    (scenario) => {
      const runtime = createSimulationRuntime();

      const firstRun = executeScenario(runtime, scenario);

      runtime.reset();
      expect(runtime.getState().gifts).toEqual([]);
      expect(runtime.getEvents().events).toEqual([]);

      const secondRun = executeScenario(runtime, scenario);

      expect(firstRun).toEqual(secondRun);
    },
  );
});

function executeScenario(
  runtime: ReturnType<typeof createSimulationRuntime>,
  scenario: ScenarioExpectation,
) {
  const seeded = runtime.seedScenario(scenario.scenarioId);
  const seededGift = getGift(seeded.state.gifts, scenario.giftId);

  expect(seeded.state.activeScenario).toMatchObject({
    id: scenario.scenarioId,
    expectedEndStatus: scenario.expectedStatus,
  });
  expect(seededGift.status).toBe("monitoring");

  scenario.run(runtime);

  const state = runtime.getState();
  const gift = getGift(state.gifts, scenario.giftId);
  const events = runtime
    .getEvents()
    .events.filter((event) => event.giftId === scenario.giftId);

  expect(gift.status).toBe(scenario.expectedStatus);
  expect(gift.comparison.latestReasonCode).toBe(scenario.expectedReasonCode);
  expect(gift.comparison.externalDependencyCount).toBe(
    scenario.expectedExternalDependencyCount,
  );
  expect(events.map((event) => event.type)).toEqual(
    scenario.expectedEventTypes,
  );

  if (scenario.expectedUncertainty) {
    expect(gift.civilStatusSignal?.uncertainty).toBe(
      scenario.expectedUncertainty,
    );
  }

  return {
    events,
    state,
  };
}

function getGift(
  gifts: SimulationGiftDto[],
  giftId: string,
): SimulationGiftDto {
  const gift = gifts.find((entry) => entry.id === giftId);

  if (!gift) {
    throw new Error(`Gift ${giftId} was not found in the simulation state.`);
  }

  return gift;
}
