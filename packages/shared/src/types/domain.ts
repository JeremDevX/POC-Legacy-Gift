export type GiftStatus =
  | "monitoring"
  | "check-in-overdue"
  | "quorum-pending"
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
  | "check-in-missed"
  | "escalation-started"
  | "quorum-updated"
  | "civil-status-received"
  | "gift-triggered"
  | "gift-blocked";

export type EventLogEntryDto = {
  at: string;
  type: DomainEventType;
  source: DomainEventSource;
  status: GiftStatus;
  reason?: string;
};
