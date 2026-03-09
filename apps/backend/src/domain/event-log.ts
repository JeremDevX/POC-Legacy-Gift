import type {
  DomainEventSource,
  DomainEventType,
  DomainReasonCode,
  EventLogDetails,
  EventLogEntryDto,
  GiftStatus,
} from "@legacygift/shared";

import type { EventLog } from "./entities.js";

export type CreateDomainEventInput = {
  at: string;
  type: DomainEventType;
  source: DomainEventSource;
  status: GiftStatus;
  reasonCode?: DomainReasonCode;
  reason?: string;
  detail?: EventLogDetails;
};

export function createDomainEventEntry(
  input: CreateDomainEventInput,
): EventLogEntryDto {
  return {
    at: input.at,
    type: input.type,
    source: input.source,
    status: input.status,
    reasonCode: input.reasonCode,
    reason: input.reason,
    detail: input.detail,
  };
}

export function appendDomainEvent(
  log: EventLog,
  input: CreateDomainEventInput,
): EventLog {
  const nextEntries = [...log.entries, createDomainEventEntry(input)].sort(
    (left, right) => left.at.localeCompare(right.at),
  );

  return {
    ...log,
    entries: nextEntries,
  };
}
