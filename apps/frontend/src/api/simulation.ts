import type {
  RecordCheckInResponseDto,
  RecordTrustedContactResponseDto,
  ResetSimulationResponseDto,
  RunProviderCheckResponseDto,
  ScenarioId,
  SeedScenarioResponseDto,
  SimulationErrorCode,
  SimulationErrorResponseDto,
  SimulationEventsResponseDto,
  SimulationStateDto,
  WorkerTickResponseDto,
} from "@legacygift/shared";

export type SimulationApiError = {
  code: SimulationErrorCode | "network-error";
  details?: Record<string, boolean | null | number | string>;
  message: string;
  status?: number;
};

type JsonMutationResponse =
  | RecordCheckInResponseDto
  | RecordTrustedContactResponseDto
  | ResetSimulationResponseDto
  | RunProviderCheckResponseDto
  | SeedScenarioResponseDto
  | WorkerTickResponseDto;

export async function fetchSimulationState(): Promise<SimulationStateDto> {
  return requestJson<SimulationStateDto>("/api/simulation/state");
}

export async function fetchSimulationEvents(): Promise<SimulationEventsResponseDto> {
  return requestJson<SimulationEventsResponseDto>("/api/simulation/events");
}

export async function resetSimulation(): Promise<ResetSimulationResponseDto> {
  return requestJson<ResetSimulationResponseDto>("/api/simulation/reset", {
    method: "POST",
  });
}

export async function seedScenario(
  scenarioId: ScenarioId,
): Promise<SeedScenarioResponseDto> {
  return requestJson<SeedScenarioResponseDto>("/api/simulation/seed", {
    method: "POST",
    body: JSON.stringify({ scenarioId }),
  });
}

export async function runWorkerTick(
  at: string,
): Promise<WorkerTickResponseDto> {
  return requestJson<WorkerTickResponseDto>("/api/simulation/tick", {
    method: "POST",
    body: JSON.stringify({ at }),
  });
}

export async function recordGiftCheckIn(
  giftId: string,
  at: string,
): Promise<RecordCheckInResponseDto> {
  return requestJson<RecordCheckInResponseDto>("/api/simulation/check-in", {
    method: "POST",
    body: JSON.stringify({ at, giftId }),
  });
}

export async function recordTrustedContactDecision(input: {
  at: string;
  contactId: string;
  decision: "approved" | "rejected";
  giftId: string;
}): Promise<RecordTrustedContactResponseDto> {
  return requestJson<RecordTrustedContactResponseDto>(
    "/api/simulation/trusted-contact-response",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function runGiftProviderCheck(
  giftId: string,
  at: string,
): Promise<RunProviderCheckResponseDto> {
  return requestJson<RunProviderCheckResponseDto>(
    "/api/simulation/provider-check",
    {
      method: "POST",
      body: JSON.stringify({ at, giftId }),
    },
  );
}

export async function readSimulationSnapshot(): Promise<{
  events: SimulationEventsResponseDto["events"];
  state: SimulationStateDto;
}> {
  const [state, eventsResponse] = await Promise.all([
    fetchSimulationState(),
    fetchSimulationEvents(),
  ]);

  return {
    state,
    events: eventsResponse.events,
  };
}

export async function refreshEventsForMutation<T extends JsonMutationResponse>(
  mutation: Promise<T>,
): Promise<{
  events: SimulationEventsResponseDto["events"];
  mutation: T;
}> {
  const result = await mutation;
  const eventsResponse = await fetchSimulationEvents();

  return {
    mutation: result,
    events: eventsResponse.events,
  };
}

async function requestJson<T>(input: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(input, {
      headers: {
        "content-type": "application/json",
      },
      ...init,
    });
  } catch (error) {
    throw toNetworkError(error);
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  return (await response.json()) as T;
}

async function toApiError(response: Response): Promise<SimulationApiError> {
  const fallback = {
    code: "network-error" as const,
    message: `Simulation API returned HTTP ${response.status}.`,
    status: response.status,
  };

  try {
    const payload =
      (await response.json()) as Partial<SimulationErrorResponseDto> | null;

    if (!payload?.error?.code || !payload.error.message) {
      return fallback;
    }

    return {
      code: payload.error.code,
      details: payload.error.details,
      message: payload.error.message,
      status: response.status,
    };
  } catch {
    return fallback;
  }
}

function toNetworkError(error: unknown): SimulationApiError {
  return {
    code: "network-error",
    message:
      error instanceof Error
        ? error.message
        : "The browser could not reach the simulation API.",
  };
}
