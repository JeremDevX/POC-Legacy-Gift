import type { ScenarioId } from "./scenarios.js";
import type {
  DomainReasonCode,
  EventLogEntryDto,
  GiftStatus,
} from "./domain.js";

export type HealthResponseDto = {
  status: "ok";
  source: "backend";
};

export type CivilStatusProviderMode =
  | "unavailable"
  | "timeout"
  | "no_match"
  | "ambiguous_match"
  | "delayed_signal"
  | "confirmed_signal"
  | "inconsistent_signal";

export type CivilStatusProviderReliability = "high" | "medium" | "low";

export type CivilStatusProviderOutcome =
  | "pending"
  | "confirmed"
  | "unavailable"
  | "ambiguous"
  | "no-match"
  | "inconsistent";

export type SimulationErrorCode =
  | "validation-error"
  | "unknown-scenario"
  | "gift-not-found"
  | "contact-not-found"
  | "invalid-action"
  | "internal-error";

export type SimulationErrorResponseDto = {
  error: {
    code: SimulationErrorCode;
    message: string;
    details?: Record<string, boolean | null | number | string>;
  };
};

export type ScenarioSummaryDto = {
  id: ScenarioId;
  label: string;
  description: string;
  expectedEndStatus: GiftStatus;
  expectedKeyObservations: string[];
  expectedReplaySignals: string[];
  strategy: "strategy-a" | "strategy-b";
};

export type SimulationScenarioDto = {
  description: string;
  expectedEndStatus: GiftStatus;
  expectedKeyObservations: string[];
  expectedReplaySignals: string[];
  id: ScenarioId;
  label: string;
};

export type CheckInPolicyDto = {
  intervalDays: number;
  gracePeriodHours: number;
  quorumRequired: number;
};

export type TrustedContactDto = {
  id: string;
  displayName: string;
  decision: "approved" | "rejected" | "pending";
  respondedAt?: string;
};

export type TriggerAttemptDto = {
  id: string;
  startedAt: string;
  resolvedAt?: string;
  finalStatus?: GiftStatus;
  reasonCode?: DomainReasonCode;
};

export type CivilStatusSignalDto = {
  provider: string;
  mode: CivilStatusProviderMode;
  outcome: CivilStatusProviderOutcome;
  observedAt: string;
  reasonCode: DomainReasonCode;
  reliability: CivilStatusProviderReliability;
  responseDelayMs: number;
  latencyMs?: number;
  uncertainty?: string;
  summary: string;
};

export type StrategyComparisonDto = {
  strategy: "strategy-a" | "strategy-b";
  stepCount: number;
  blockingCount: number;
  externalDependencyCount: number;
  pendingDecisionCount: number;
  latestDecisionSource:
    | "civil-provider"
    | "none"
    | "system"
    | "trusted-contact"
    | "user"
    | "worker";
  latestReasonCode?: DomainReasonCode;
};

export type SimulationGiftDto = {
  id: string;
  strategy: "strategy-a" | "strategy-b";
  status: GiftStatus;
  trustedContacts: TrustedContactDto[];
  checkInPolicy?: CheckInPolicyDto;
  lastCheckInAt?: string;
  nextCheckInDueAt?: string;
  escalationStartedAt?: string;
  triggerAttempt?: TriggerAttemptDto;
  civilStatusSignal?: CivilStatusSignalDto;
  comparison: StrategyComparisonDto;
};

export type SimulationStateDto = {
  activeScenario: SimulationScenarioDto | null;
  availableScenarios: ScenarioSummaryDto[];
  defaultProviderMode: CivilStatusProviderMode;
  gifts: SimulationGiftDto[];
  providerModes: Record<string, CivilStatusProviderMode>;
};

export type SimulationEventDto = EventLogEntryDto & {
  giftId: string;
  strategy: "strategy-a" | "strategy-b";
  sequence: number;
};

export type SimulationEventsResponseDto = {
  events: SimulationEventDto[];
};

export type ResetSimulationResponseDto = {
  state: SimulationStateDto;
};

export type SeedScenarioRequestDto = {
  scenarioId: ScenarioId;
};

export type SeedScenarioResponseDto = {
  state: SimulationStateDto;
};

export type WorkerTickRequestDto = {
  at: string;
};

export type WorkerTickResponseDto = {
  state: SimulationStateDto;
  updatedGiftIds: string[];
};

export type RecordCheckInRequestDto = {
  giftId: string;
  at: string;
};

export type RecordCheckInResponseDto = {
  state: SimulationStateDto;
  changed: boolean;
  affectedGiftId: string;
};

export type RecordTrustedContactResponseRequestDto = {
  giftId: string;
  contactId: string;
  decision: "approved" | "rejected";
  at: string;
};

export type RecordTrustedContactResponseDto = {
  state: SimulationStateDto;
  changed: boolean;
  affectedGiftId: string;
};

export type RunProviderCheckRequestDto = {
  giftId: string;
  at: string;
};

export type RunProviderCheckResponseDto = {
  state: SimulationStateDto;
  changed: boolean;
  affectedGiftId: string;
  providerResult?: CivilStatusSignalDto;
};

export type SetProviderModeRequestDto = {
  giftId?: string;
  mode: CivilStatusProviderMode;
};

export type SetProviderModeResponseDto = {
  state: SimulationStateDto;
  changed: boolean;
  scope: "default" | "gift";
  affectedGiftId?: string;
};
