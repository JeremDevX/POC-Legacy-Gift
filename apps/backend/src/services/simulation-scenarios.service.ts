import type {
  CivilStatusProviderMode,
  ScenarioId,
  ScenarioSummaryDto,
} from "@legacygift/shared";

import {
  createStrategyAGiftRecord,
  type StrategyAGiftSeed,
} from "./strategy-a.service.js";
import {
  createStrategyBGiftRecord,
  type StrategyBGiftSeed,
} from "./strategy-b.service.js";
import type { GiftRecord } from "../store/gift-store.js";

type ScenarioDefinition = {
  id: ScenarioId;
  label: string;
  description: string;
  expectedEndStatus: ScenarioSummaryDto["expectedEndStatus"];
  expectedKeyObservations: ScenarioSummaryDto["expectedKeyObservations"];
  expectedReplaySignals: ScenarioSummaryDto["expectedReplaySignals"];
  strategy: "strategy-a" | "strategy-b";
  buildRecords(): GiftRecord[];
  providerModes?: Record<string, CivilStatusProviderMode>;
};

const STRATEGY_A_CONTACTS = [
  {
    id: "contact-01",
    displayName: "Alice",
  },
  {
    id: "contact-02",
    displayName: "Bob",
  },
] as const;

const STRATEGY_A_POLICY: StrategyAGiftSeed["checkInPolicy"] = {
  intervalDays: 1,
  gracePeriodHours: 12,
  quorumRequired: 2,
};

const SCENARIO_DEFINITIONS: readonly ScenarioDefinition[] = [
  {
    id: "scenario-01",
    label: "On-time check-in",
    description: "Living user checks in before the deadline.",
    expectedEndStatus: "monitoring",
    expectedKeyObservations: [
      "The gift stays in monitoring with the owner as the latest decision source.",
      "The next check-in deadline moves forward after the user check-in.",
      "No quorum or delivery event appears in the journal.",
    ],
    expectedReplaySignals: [
      "Reset returns the store to zero gifts and zero active scenario.",
      "Seeding this scenario always restores gift-a-01 with the same baseline timestamps.",
    ],
    strategy: "strategy-a",
    buildRecords: () => [
      toRecord(
        createStrategyAGiftRecord({
          id: "gift-a-01",
          ownerId: "user-01",
          createdAt: "2026-03-09T08:00:00.000Z",
          checkInPolicy: STRATEGY_A_POLICY,
          trustedContacts: STRATEGY_A_CONTACTS,
        }),
      ),
    ],
  },
  {
    id: "scenario-02",
    label: "Late recovery",
    description: "A missed check-in is recovered before full escalation.",
    expectedEndStatus: "monitoring",
    expectedKeyObservations: [
      "A worker tick first exposes a check-in-overdue state before recovery.",
      "A late owner check-in returns the gift to monitoring before quorum starts.",
      "The journal records the overdue reason without any delivery event.",
    ],
    expectedReplaySignals: [
      "Reset removes the overdue state before the scenario is relaunched.",
      "Repeating the same tick and check-in sequence yields the same final monitoring state.",
    ],
    strategy: "strategy-a",
    buildRecords: () => [
      toRecord(
        createStrategyAGiftRecord({
          id: "gift-a-02",
          ownerId: "user-02",
          createdAt: "2026-03-09T08:00:00.000Z",
          checkInPolicy: STRATEGY_A_POLICY,
          trustedContacts: STRATEGY_A_CONTACTS,
        }),
      ),
    ],
  },
  {
    id: "scenario-03",
    label: "Trusted-contact quorum",
    description: "A missed check-in escalates to a 2/2 trusted-contact vote.",
    expectedEndStatus: "triggered",
    expectedKeyObservations: [
      "A worker tick escalates the gift from overdue to quorum-pending.",
      "Both trusted contacts must approve before delivery is triggered.",
      "The final trigger attempt records reason code quorum-reached.",
    ],
    expectedReplaySignals: [
      "Reset clears all prior quorum decisions before reseeding.",
      "Running the same tick and 2/2 approval sequence reproduces the same five journal events.",
    ],
    strategy: "strategy-a",
    buildRecords: () => [
      toRecord(
        createStrategyAGiftRecord({
          id: "gift-a-03",
          ownerId: "user-03",
          createdAt: "2026-03-09T08:00:00.000Z",
          checkInPolicy: STRATEGY_A_POLICY,
          trustedContacts: STRATEGY_A_CONTACTS,
        }),
      ),
    ],
  },
  {
    id: "scenario-04",
    label: "Provider unavailable",
    description: "Strategy B depends on an unavailable civil-status provider.",
    expectedEndStatus: "provider-unavailable",
    expectedKeyObservations: [
      "A provider check leaves the gift blocked on an external dependency.",
      "The latest reason code becomes provider-unavailable.",
      "The provider signal keeps uncertainty visible instead of silently triggering delivery.",
    ],
    expectedReplaySignals: [
      "Reset removes the provider signal and gift-specific provider mode override state.",
      "Running the same provider check again produces the same unavailable outcome and reason code.",
    ],
    strategy: "strategy-b",
    buildRecords: () => [
      toRecord(
        createStrategyBGiftRecord({
          id: "gift-b-04",
          ownerId: "user-04",
          createdAt: "2026-03-09T08:00:00.000Z",
        }),
      ),
    ],
    providerModes: {
      "gift-b-04": "unavailable",
    },
  },
  {
    id: "scenario-05",
    label: "Ambiguous provider result",
    description: "Strategy B receives multiple registry matches and blocks.",
    expectedEndStatus: "blocked",
    expectedKeyObservations: [
      "The provider response remains externally sourced but inconclusive.",
      "The latest reason code becomes provider-ambiguous.",
      "The uncertainty field explains why Strategy B cannot deliver safely.",
    ],
    expectedReplaySignals: [
      "Reset clears the ambiguous provider signal before reseeding.",
      "Repeating the same provider check preserves the blocked end state and ambiguity evidence.",
    ],
    strategy: "strategy-b",
    buildRecords: () => [
      toRecord(
        createStrategyBGiftRecord({
          id: "gift-b-05",
          ownerId: "user-05",
          createdAt: "2026-03-09T08:00:00.000Z",
        }),
      ),
    ],
    providerModes: {
      "gift-b-05": "ambiguous_match",
    },
  },
  {
    id: "scenario-06",
    label: "Delayed provider signal",
    description:
      "Strategy B stays pending because the registry feed is delayed.",
    expectedEndStatus: "provider-pending",
    expectedKeyObservations: [
      "The provider signal remains pending with an explicit uncertainty message.",
      "External dependency count stays visible even though no trigger occurs.",
      "The gift transitions to provider-pending, not blocked or triggered, on the delayed signal alone.",
    ],
    expectedReplaySignals: [
      "Reset removes the pending provider signal before the scenario is relaunched.",
      "Repeating the same provider check keeps the same monitoring status and pending reason code.",
    ],
    strategy: "strategy-b",
    buildRecords: () => [
      toRecord(
        createStrategyBGiftRecord({
          id: "gift-b-06",
          ownerId: "user-06",
          createdAt: "2026-03-09T08:00:00.000Z",
        }),
      ),
    ],
    providerModes: {
      "gift-b-06": "delayed_signal",
    },
  },
  {
    id: "scenario-07",
    label: "Confirmed provider signal",
    description:
      "Strategy B receives a confirmed registry signal and triggers.",
    expectedEndStatus: "triggered",
    expectedKeyObservations: [
      "A single provider check triggers delivery from an external registry signal.",
      "The latest reason code becomes provider-confirmed.",
      "The comparison metrics still expose the external dependency count after delivery.",
    ],
    expectedReplaySignals: [
      "Reset clears the confirmed signal before reseeding.",
      "Repeating the same provider check reproduces the same triggered state and provider-confirmed reason code.",
    ],
    strategy: "strategy-b",
    buildRecords: () => [
      toRecord(
        createStrategyBGiftRecord({
          id: "gift-b-07",
          ownerId: "user-07",
          createdAt: "2026-03-09T08:00:00.000Z",
        }),
      ),
    ],
    providerModes: {
      "gift-b-07": "confirmed_signal",
    },
  },
] as const;

export function listScenarioSummaries(): ScenarioSummaryDto[] {
  return SCENARIO_DEFINITIONS.map((scenario) => ({
    id: scenario.id,
    label: scenario.label,
    description: scenario.description,
    expectedEndStatus: scenario.expectedEndStatus,
    expectedKeyObservations: [...scenario.expectedKeyObservations],
    expectedReplaySignals: [...scenario.expectedReplaySignals],
    strategy: scenario.strategy,
  }));
}

export function getScenarioSummary(
  scenarioId: ScenarioId,
): ScenarioSummaryDto | undefined {
  return listScenarioSummaries().find((scenario) => scenario.id === scenarioId);
}

export function buildScenarioSeed(scenarioId: ScenarioId): {
  records: GiftRecord[];
  providerModes: Record<string, CivilStatusProviderMode>;
} | null {
  const definition = SCENARIO_DEFINITIONS.find(
    (scenario) => scenario.id === scenarioId,
  );

  if (!definition) {
    return null;
  }

  return {
    records: definition.buildRecords(),
    providerModes: { ...(definition.providerModes ?? {}) },
  };
}

function toRecord(result: {
  gift: GiftRecord["gift"];
  eventLog: GiftRecord["eventLog"];
}): GiftRecord {
  return {
    gift: result.gift,
    eventLog: result.eventLog,
  };
}
