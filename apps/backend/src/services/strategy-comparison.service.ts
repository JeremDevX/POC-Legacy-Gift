import type {
  DomainEventSource,
  DomainReasonCode,
  GiftStatus,
} from "@legacygift/shared";

import { isProviderBlockingReason } from "../adapters/civil-status-provider.js";
import type { EventLog, Gift, GiftStrategy } from "../domain/entities.js";

export type StrategyComparisonMetrics = {
  strategy: GiftStrategy;
  stepCount: number;
  blockingCount: number;
  externalDependencyCount: number;
  pendingDecisionCount: number;
  latestDecisionSource: DomainEventSource | "none";
  latestReasonCode?: DomainReasonCode;
};

export function buildStrategyComparisonMetrics(input: {
  gift: Gift;
  eventLog: EventLog;
}): StrategyComparisonMetrics {
  const latestEntry = input.eventLog.entries.at(-1);

  return {
    strategy: input.gift.strategy,
    stepCount: input.eventLog.entries.length,
    blockingCount: input.eventLog.entries.filter((entry) =>
      isBlockingEntry(entry.reasonCode),
    ).length,
    externalDependencyCount: input.eventLog.entries.filter((entry) =>
      isExternalDependencyEntry(entry.type, entry.source),
    ).length,
    pendingDecisionCount: isPendingStatus(input.gift.status) ? 1 : 0,
    latestDecisionSource: latestEntry?.source ?? "none",
    latestReasonCode: latestEntry?.reasonCode,
  };
}

function isBlockingEntry(reasonCode: DomainReasonCode | undefined): boolean {
  return (
    reasonCode === "gift-blocked" ||
    reasonCode === "quorum-unreachable" ||
    isProviderBlockingReason(reasonCode)
  );
}

function isExternalDependencyEntry(
  eventType: string,
  source: DomainEventSource,
): boolean {
  return source === "civil-provider" || eventType.startsWith("provider-");
}

function isPendingStatus(status: GiftStatus): boolean {
  return (
    status === "check-in-overdue" ||
    status === "quorum-pending" ||
    status === "provider-pending" ||
    status === "provider-unavailable"
  );
}
