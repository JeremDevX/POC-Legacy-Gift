export type GiftStatus =
  | "monitoring"
  | "check-in-overdue"
  | "quorum-pending"
  | "provider-pending"
  | "provider-unavailable"
  | "triggered"
  | "blocked";

export type DomainEventSource =
  | "user"
  | "trusted-contact"
  | "worker"
  | "civil-provider"
  | "system";

export type DomainEventType =
  | "check-in-reported"
  | "check-in-overdue"
  | "quorum-started"
  | "quorum-response-recorded"
  | "provider-check-requested"
  | "provider-unavailable"
  | "provider-result-received"
  | "gift-triggered"
  | "gift-blocked";

export type DomainReasonCode =
  | "check-in-reported"
  | "check-in-recovered"
  | "deadline-reached"
  | "escalation-required"
  | "quorum-pending"
  | "quorum-reached"
  | "quorum-unreachable"
  | "provider-pending"
  | "provider-requested"
  | "provider-confirmed"
  | "provider-timeout"
  | "provider-unavailable"
  | "provider-ambiguous"
  | "provider-no-match"
  | "provider-inconsistent"
  | "gift-blocked"
  | "invalid-transition"
  | "terminal-status";

export type EventLogDetailValue = boolean | null | number | string;

export type EventLogDetails = Record<string, EventLogDetailValue>;

export type EventLogEntryDto = {
  at: string;
  type: DomainEventType;
  source: DomainEventSource;
  status: GiftStatus;
  reasonCode?: DomainReasonCode;
  reason?: string;
  detail?: EventLogDetails;
};
