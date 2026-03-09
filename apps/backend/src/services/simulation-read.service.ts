import type {
  CivilStatusProviderMode,
  SimulationEventDto,
  SimulationEventsResponseDto,
  SimulationGiftDto,
  SimulationStateDto,
} from "@legacygift/shared";

import type { GiftStore } from "../store/gift-store.js";
import { buildStrategyComparisonMetrics } from "./strategy-comparison.service.js";
import {
  getScenarioSummary,
  listScenarioSummaries,
} from "./simulation-scenarios.service.js";

export function buildSimulationState(input: {
  activeScenarioId: SimulationStateDto["activeScenario"] extends null
    ? never
    : string | null;
  defaultProviderMode: CivilStatusProviderMode;
  providerModes: Record<string, CivilStatusProviderMode>;
  store: GiftStore;
}): SimulationStateDto {
  const gifts = input.store
    .listRecords()
    .map((record) => mapGift(record, buildStrategyComparisonMetrics(record)))
    .sort(compareGifts);

  return {
    activeScenario: input.activeScenarioId
      ? (getScenarioSummary(input.activeScenarioId as never) ?? null)
      : null,
    availableScenarios: listScenarioSummaries(),
    defaultProviderMode: input.defaultProviderMode,
    gifts,
    providerModes: { ...input.providerModes },
  };
}

export function buildSimulationEvents(
  store: GiftStore,
): SimulationEventsResponseDto {
  const events = store
    .listRecords()
    .flatMap((record) =>
      record.eventLog.entries.map((entry, index) => ({
        giftId: record.gift.id,
        strategy: record.gift.strategy,
        sequence: index + 1,
        ...entry,
      })),
    )
    .sort(compareEvents);

  return {
    events,
  };
}

function mapGift(
  record: ReturnType<GiftStore["listRecords"]>[number],
  comparison: SimulationGiftDto["comparison"],
): SimulationGiftDto {
  return {
    id: record.gift.id,
    strategy: record.gift.strategy,
    status: record.gift.status,
    trustedContacts: record.gift.trustedContacts.map((contact) => ({
      id: contact.id,
      displayName: contact.displayName,
      decision: contact.decision,
      respondedAt: contact.respondedAt,
    })),
    checkInPolicy: record.gift.checkInPolicy
      ? { ...record.gift.checkInPolicy }
      : undefined,
    lastCheckInAt: record.gift.lastCheckInAt,
    nextCheckInDueAt: record.gift.nextCheckInDueAt,
    escalationStartedAt: record.gift.escalationStartedAt,
    triggerAttempt: record.gift.triggerAttempt
      ? {
          id: record.gift.triggerAttempt.id,
          startedAt: record.gift.triggerAttempt.startedAt,
          resolvedAt: record.gift.triggerAttempt.resolvedAt,
          finalStatus: record.gift.triggerAttempt.finalStatus,
          reasonCode: record.gift.triggerAttempt.reasonCode,
        }
      : undefined,
    civilStatusSignal: record.gift.civilStatusSignal
      ? {
          provider: record.gift.civilStatusSignal.provider,
          mode: record.gift.civilStatusSignal.mode as CivilStatusProviderMode,
          outcome: record.gift.civilStatusSignal.outcome,
          observedAt: record.gift.civilStatusSignal.observedAt,
          reasonCode: record.gift.civilStatusSignal.reasonCode,
          reliability: record.gift.civilStatusSignal.reliability,
          responseDelayMs: record.gift.civilStatusSignal.responseDelayMs,
          latencyMs: record.gift.civilStatusSignal.latencyMs,
          uncertainty: record.gift.civilStatusSignal.uncertainty,
          summary: record.gift.civilStatusSignal.summary,
        }
      : undefined,
    comparison,
  };
}

function compareGifts(
  left: SimulationGiftDto,
  right: SimulationGiftDto,
): number {
  if (left.strategy !== right.strategy) {
    return left.strategy.localeCompare(right.strategy);
  }

  return left.id.localeCompare(right.id);
}

function compareEvents(
  left: SimulationEventDto,
  right: SimulationEventDto,
): number {
  const byTime = left.at.localeCompare(right.at);

  if (byTime !== 0) {
    return byTime;
  }

  const byGift = left.giftId.localeCompare(right.giftId);

  if (byGift !== 0) {
    return byGift;
  }

  return left.sequence - right.sequence;
}
