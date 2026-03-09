import { appendDomainEvent } from "../domain/event-log.js";
import {
  applyGiftTransition,
  isTerminalStatus,
} from "../domain/gift-state-machine.js";
import type { EventLog, Gift } from "../domain/entities.js";
import type { GiftStore } from "../store/gift-store.js";
import type {
  CivilStatusProvider,
  CivilStatusProviderResult,
} from "../adapters/civil-status-provider.js";
import { buildStrategyComparisonMetrics } from "./strategy-comparison.service.js";

export type StrategyBGiftSeed = {
  id: string;
  ownerId: string;
  createdAt: string;
};

export type StrategyBWorkflowResult = {
  changed: boolean;
  gift: Gift;
  eventLog: EventLog;
  providerResult?: CivilStatusProviderResult;
  comparison: ReturnType<typeof buildStrategyComparisonMetrics>;
};

export function createStrategyBGiftRecord(
  seed: StrategyBGiftSeed,
): StrategyBWorkflowResult {
  const gift: Gift = {
    id: seed.id,
    ownerId: seed.ownerId,
    strategy: "strategy-b",
    status: "monitoring",
    trustedContacts: [],
  };

  return toWorkflowResult(
    {
      gift,
      eventLog: {
        giftId: seed.id,
        entries: [],
      },
    },
    true,
  );
}

export function runStrategyBProviderCheck(
  store: GiftStore,
  provider: CivilStatusProvider,
  input: {
    giftId: string;
    at: string;
  },
): StrategyBWorkflowResult {
  const record = getStrategyBRecord(store, input.giftId);

  if (isTerminalStatus(record.gift.status)) {
    return toWorkflowResult(record, false);
  }

  const providerResult = provider.queryStatus({
    requestedAt: input.at,
    subject: {
      giftId: record.gift.id,
      ownerId: record.gift.ownerId,
    },
  });

  let nextRecord = record;
  let changed = false;

  if (
    record.gift.status === "monitoring" ||
    record.gift.status === "provider-unavailable"
  ) {
    nextRecord = startProviderAttempt(store, nextRecord, {
      at: input.at,
      providerResult,
    });
    changed = true;
  }

  nextRecord = recordProviderResult(store, nextRecord, providerResult);
  changed = true;

  if (providerResult.outcome === "pending") {
    return toWorkflowResult(nextRecord, changed, providerResult);
  }

  const resolvedRecord = applyProviderDecision(
    store,
    nextRecord,
    providerResult,
  );

  return toWorkflowResult(resolvedRecord, true, providerResult);
}

function startProviderAttempt(
  store: GiftStore,
  record: {
    gift: Gift;
    eventLog: EventLog;
  },
  input: {
    at: string;
    providerResult: CivilStatusProviderResult;
  },
): {
  gift: Gift;
  eventLog: EventLog;
} {
  const transition = applyGiftTransition(record.gift.status, {
    type: "mark-provider-pending",
    at: input.at,
    source: "system",
    reasonCode: "provider-requested",
    reason:
      "A civil-status verification was requested from the external provider.",
    detail: {
      provider: input.providerResult.provider,
      mode: input.providerResult.mode,
      externalDependency: "civil-provider",
    },
  });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  return store.saveRecord({
    gift: {
      ...record.gift,
      status: transition.nextStatus,
      triggerAttempt: {
        id: `strategy-b-${record.gift.id}-${input.at}`,
        giftId: record.gift.id,
        strategy: "strategy-b",
        startedAt: input.at,
      },
    },
    eventLog: appendDomainEvent(record.eventLog, transition.event),
  });
}

function recordProviderResult(
  store: GiftStore,
  record: {
    gift: Gift;
    eventLog: EventLog;
  },
  providerResult: CivilStatusProviderResult,
): {
  gift: Gift;
  eventLog: EventLog;
} {
  return store.saveRecord({
    gift: {
      ...record.gift,
      civilStatusSignal: {
        provider: providerResult.provider,
        mode: providerResult.mode,
        outcome: providerResult.outcome,
        observedAt: providerResult.observedAt,
        reasonCode: providerResult.reasonCode,
        reliability: providerResult.reliability,
        responseDelayMs: providerResult.responseDelayMs,
        latencyMs: providerResult.latencyMs,
        uncertainty: providerResult.uncertainty,
        summary: providerResult.summary,
      },
    },
    eventLog: appendDomainEvent(record.eventLog, {
      at: providerResult.observedAt,
      type: "provider-result-received",
      source: "civil-provider",
      status: record.gift.status,
      reasonCode: providerResult.reasonCode,
      reason: providerResult.summary,
      detail: {
        provider: providerResult.provider,
        mode: providerResult.mode,
        outcome: providerResult.outcome,
        reliability: providerResult.reliability,
        responseDelayMs: providerResult.responseDelayMs,
        latencyMs: providerResult.latencyMs,
        decisionSource: "civil-provider",
      },
    }),
  });
}

function applyProviderDecision(
  store: GiftStore,
  record: {
    gift: Gift;
    eventLog: EventLog;
  },
  providerResult: CivilStatusProviderResult,
): {
  gift: Gift;
  eventLog: EventLog;
} {
  const transition =
    providerResult.outcome === "confirmed"
      ? applyGiftTransition(record.gift.status, {
          type: "trigger-gift",
          at: providerResult.observedAt,
          source: "civil-provider",
          reasonCode: "provider-confirmed",
          reason: providerResult.summary,
          detail: {
            provider: providerResult.provider,
            mode: providerResult.mode,
            decisionSource: "civil-provider",
          },
        })
      : providerResult.outcome === "unavailable"
        ? applyGiftTransition(record.gift.status, {
            type: "mark-provider-unavailable",
            at: providerResult.observedAt,
            source: "civil-provider",
            reasonCode: toUnavailableReasonCode(providerResult),
            reason: providerResult.summary,
            detail: {
              provider: providerResult.provider,
              mode: providerResult.mode,
              uncertainty: providerResult.uncertainty ?? "none",
            },
          })
        : applyGiftTransition(record.gift.status, {
            type: "block-gift",
            at: providerResult.observedAt,
            source: "civil-provider",
            reasonCode: toBlockingReasonCode(providerResult),
            reason: providerResult.summary,
            detail: {
              provider: providerResult.provider,
              mode: providerResult.mode,
              uncertainty: providerResult.uncertainty ?? "none",
              decisionSource: "civil-provider",
            },
          });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  return store.saveRecord({
    gift: {
      ...record.gift,
      status: transition.nextStatus,
      triggerAttempt: record.gift.triggerAttempt
        ? {
            ...record.gift.triggerAttempt,
            resolvedAt: providerResult.observedAt,
            finalStatus: transition.nextStatus,
            reasonCode: transition.event.reasonCode,
          }
        : undefined,
    },
    eventLog: appendDomainEvent(record.eventLog, transition.event),
  });
}

function getStrategyBRecord(
  store: GiftStore,
  giftId: string,
): {
  gift: Gift;
  eventLog: EventLog;
} {
  const record = store.getRecord(giftId);

  if (!record) {
    throw new Error(`Gift ${giftId} does not exist.`);
  }

  if (record.gift.strategy !== "strategy-b") {
    throw new Error(`Gift ${giftId} does not use strategy B.`);
  }

  return record;
}

function toWorkflowResult(
  record: {
    gift: Gift;
    eventLog: EventLog;
  },
  changed: boolean,
  providerResult?: CivilStatusProviderResult,
): StrategyBWorkflowResult {
  return {
    changed,
    gift: record.gift,
    eventLog: record.eventLog,
    providerResult,
    comparison: buildStrategyComparisonMetrics(record),
  };
}

function toUnavailableReasonCode(
  providerResult: CivilStatusProviderResult,
): "provider-timeout" | "provider-unavailable" {
  return providerResult.reasonCode === "provider-timeout"
    ? "provider-timeout"
    : "provider-unavailable";
}

function toBlockingReasonCode(
  providerResult: CivilStatusProviderResult,
): "provider-ambiguous" | "provider-no-match" | "provider-inconsistent" {
  switch (providerResult.reasonCode) {
    case "provider-ambiguous":
      return "provider-ambiguous";
    case "provider-no-match":
      return "provider-no-match";
    case "provider-inconsistent":
      return "provider-inconsistent";
    default:
      throw new Error(
        `Provider result ${providerResult.reasonCode} cannot block the gift.`,
      );
  }
}
