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
