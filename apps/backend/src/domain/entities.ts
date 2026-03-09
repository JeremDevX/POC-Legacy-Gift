import type {
  DomainReasonCode,
  EventLogEntryDto,
  GiftStatus,
} from "@legacygift/shared";

export type GiftStrategy = "strategy-a" | "strategy-b";

export type TrustedContactDecision = "approved" | "rejected" | "pending";

export type CivilStatusOutcome =
  | "pending"
  | "confirmed"
  | "unavailable"
  | "ambiguous"
  | "no-match"
  | "inconsistent";

export type User = {
  id: string;
  displayName: string;
};

export type CheckInPolicy = {
  intervalDays: number;
  gracePeriodHours: number;
  quorumRequired: number;
};

export type TrustedContact = {
  id: string;
  giftId: string;
  displayName: string;
  decision: TrustedContactDecision;
  respondedAt?: string;
};

export type TriggerAttempt = {
  id: string;
  giftId: string;
  strategy: GiftStrategy;
  startedAt: string;
  resolvedAt?: string;
  finalStatus?: GiftStatus;
  reasonCode?: DomainReasonCode;
};

export type CivilStatusSignal = {
  provider: string;
  mode: string;
  outcome: CivilStatusOutcome;
  observedAt: string;
  reasonCode: DomainReasonCode;
  reliability: "high" | "medium" | "low";
  responseDelayMs: number;
  latencyMs?: number;
  uncertainty?: string;
  summary: string;
};

export type Gift = {
  id: string;
  ownerId: string;
  strategy: GiftStrategy;
  status: GiftStatus;
  trustedContacts: TrustedContact[];
  checkInPolicy?: CheckInPolicy;
  lastCheckInAt?: string;
  nextCheckInDueAt?: string;
  escalationStartedAt?: string;
  triggerAttempt?: TriggerAttempt;
  civilStatusSignal?: CivilStatusSignal;
};

export type EventLog = {
  giftId: string;
  entries: EventLogEntryDto[];
};
