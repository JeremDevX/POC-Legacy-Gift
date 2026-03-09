import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import type {
  RecordTrustedContactResponseRequestDto,
  ScenarioId,
  SimulationEventDto,
  SimulationGiftDto,
  SimulationStateDto,
} from "@legacygift/shared";
import {
  recordTrustedContactDecision as postTrustedContactDecision,
  readSimulationSnapshot,
  recordGiftCheckIn,
  refreshEventsForMutation,
  resetSimulation,
  runGiftProviderCheck,
  runWorkerTick as postWorkerTick,
  seedScenario,
  type SimulationApiError,
} from "../api/simulation";

export type SimulationFeedback = {
  message: string;
  tone: "error" | "success";
};

type SimulationSnapshot = {
  events: SimulationEventDto[];
  state: SimulationStateDto;
};

export type SimulationRunnerState = {
  errorMessage: string | null;
  feedback: SimulationFeedback | null;
  pendingAction: string | null;
  phase: "error" | "loading" | "ready";
  simulation: SimulationSnapshot | null;
};

export type SimulationRunnerController = {
  clearFeedback(): void;
  launchScenario(scenarioId: ScenarioId): Promise<void>;
  recordCheckIn(gift: SimulationGiftDto): Promise<void>;
  recordTrustedContactDecision(input: {
    contactId: string;
    decision: RecordTrustedContactResponseRequestDto["decision"];
    gift: SimulationGiftDto;
  }): Promise<void>;
  refresh(): Promise<void>;
  reset(): Promise<void>;
  runProviderCheck(gift: SimulationGiftDto): Promise<void>;
  runWorkerTick(): Promise<void>;
  state: SimulationRunnerState;
};

const INITIAL_STATE: SimulationRunnerState = {
  errorMessage: null,
  feedback: null,
  pendingAction: null,
  phase: "loading",
  simulation: null,
};

export function useSimulationRunner(): SimulationRunnerController {
  const [state, setState] = useState<SimulationRunnerState>(INITIAL_STATE);

  useEffect(() => {
    void loadSnapshot(setState);
  }, []);

  return {
    state,
    async refresh() {
      await loadSnapshot(setState);
    },
    async reset() {
      await runMutation(setState, "reset", resetSimulation(), {
        successMessage: "Simulation reset. No scenario is active.",
      });
    },
    async launchScenario(scenarioId) {
      await runMutation(
        setState,
        `seed:${scenarioId}`,
        seedScenario(scenarioId),
        {
          successMessage: `Scenario ${scenarioId} is now active.`,
        },
      );
    },
    async runWorkerTick() {
      const snapshot = state.simulation;

      if (!snapshot) {
        return;
      }

      await runMutation(
        setState,
        "worker-tick",
        postWorkerTick(deriveNextWorkerTickAt(snapshot.state)),
        {
          successMessage: "Worker tick completed.",
        },
      );
    },
    async recordCheckIn(gift) {
      await runMutation(
        setState,
        `check-in:${gift.id}`,
        recordGiftCheckIn(gift.id, deriveCheckInAt(gift)),
        {
          successMessage: `Check-in recorded for ${gift.id}.`,
        },
      );
    },
    async recordTrustedContactDecision(input) {
      await runMutation(
        setState,
        `${input.decision}:${input.contactId}`,
        postTrustedContactDecision({
          at: deriveTrustedContactDecisionAt(input.gift),
          contactId: input.contactId,
          decision: input.decision,
          giftId: input.gift.id,
        }),
        {
          successMessage: `Trusted contact response recorded for ${input.gift.id}.`,
        },
      );
    },
    async runProviderCheck(gift) {
      await runMutation(
        setState,
        `provider-check:${gift.id}`,
        runGiftProviderCheck(gift.id, deriveProviderCheckAt(gift)),
        {
          successMessage: `Civil-status provider checked for ${gift.id}.`,
        },
      );
    },
    clearFeedback() {
      setState((current) => ({
        ...current,
        feedback: null,
      }));
    },
  };
}

export function deriveNextWorkerTickAt(state: SimulationStateDto): string {
  const candidateDates = state.gifts
    .map(getNextWorkerTickCandidate)
    .filter(isDefined);

  if (candidateDates.length === 0) {
    return new Date().toISOString();
  }

  const latest = candidateDates.sort().at(-1);
  return offsetIsoTimestamp(latest ?? new Date().toISOString(), 60_000);
}

function getNextWorkerTickCandidate(
  gift: SimulationGiftDto,
): string | undefined {
  if (gift.strategy !== "strategy-a") {
    return undefined;
  }

  if (
    gift.status === "check-in-overdue" &&
    gift.nextCheckInDueAt &&
    gift.checkInPolicy
  ) {
    return offsetIsoTimestamp(
      gift.nextCheckInDueAt,
      gift.checkInPolicy.gracePeriodHours * 60 * 60 * 1000,
    );
  }

  return [gift.nextCheckInDueAt, gift.escalationStartedAt].find(isDefined);
}

export function deriveCheckInAt(gift: SimulationGiftDto): string {
  if (gift.status === "monitoring" && gift.nextCheckInDueAt) {
    return offsetIsoTimestamp(gift.nextCheckInDueAt, -60_000);
  }

  if (gift.nextCheckInDueAt) {
    return offsetIsoTimestamp(gift.nextCheckInDueAt, 60_000);
  }

  return new Date().toISOString();
}

export function deriveProviderCheckAt(gift: SimulationGiftDto): string {
  if (gift.civilStatusSignal?.observedAt) {
    return offsetIsoTimestamp(gift.civilStatusSignal.observedAt, 60_000);
  }

  return new Date().toISOString();
}

export function deriveTrustedContactDecisionAt(
  gift: SimulationGiftDto,
): string {
  if (gift.escalationStartedAt) {
    return offsetIsoTimestamp(gift.escalationStartedAt, 60_000);
  }

  return new Date().toISOString();
}

export function sortSimulationEvents(
  events: SimulationEventDto[],
): SimulationEventDto[] {
  return [...events].sort((left, right) => {
    const byTime = left.at.localeCompare(right.at);

    if (byTime !== 0) {
      return byTime;
    }

    const byGift = left.giftId.localeCompare(right.giftId);

    if (byGift !== 0) {
      return byGift;
    }

    return left.sequence - right.sequence;
  });
}

async function loadSnapshot(
  setState: Dispatch<SetStateAction<SimulationRunnerState>>,
): Promise<void> {
  setState((current) => ({
    ...current,
    errorMessage: null,
    phase: current.simulation ? current.phase : "loading",
    pendingAction: "load",
  }));

  try {
    const snapshot = await readSimulationSnapshot();

    setState((current) => ({
      ...current,
      errorMessage: null,
      pendingAction: null,
      phase: "ready",
      simulation: {
        state: snapshot.state,
        events: sortSimulationEvents(snapshot.events),
      },
    }));
  } catch (error) {
    setState((current) => ({
      ...current,
      errorMessage: toUserMessage(error),
      pendingAction: null,
      phase: "error",
    }));
  }
}

async function runMutation<T extends { state: SimulationStateDto }>(
  setState: Dispatch<SetStateAction<SimulationRunnerState>>,
  pendingAction: string,
  mutation: Promise<T>,
  options: { successMessage: string },
): Promise<void> {
  setState((current) => ({
    ...current,
    errorMessage: null,
    feedback: null,
    pendingAction,
  }));

  try {
    const result = await refreshEventsForMutation(mutation);

    setState((current) => ({
      ...current,
      errorMessage: null,
      feedback: {
        message: options.successMessage,
        tone: "success",
      },
      pendingAction: null,
      phase: "ready",
      simulation: {
        state: result.mutation.state,
        events: sortSimulationEvents(result.events),
      },
    }));
  } catch (error) {
    setState((current) => ({
      ...current,
      errorMessage: current.simulation ? null : toUserMessage(error),
      feedback: {
        message: toUserMessage(error),
        tone: "error",
      },
      pendingAction: null,
      phase: current.simulation ? "ready" : "error",
    }));
  }
}

function offsetIsoTimestamp(value: string, milliseconds: number): string {
  return new Date(new Date(value).getTime() + milliseconds).toISOString();
}

function isDefined(value: string | undefined): value is string {
  return typeof value === "string";
}

function toUserMessage(error: unknown): string {
  if (isSimulationApiError(error)) {
    return error.message;
  }

  return error instanceof Error
    ? error.message
    : "The simulation UI could not complete the request.";
}

function isSimulationApiError(error: unknown): error is SimulationApiError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  );
}
