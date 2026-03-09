import type { Response } from "express";
import type { SimulationErrorCode } from "@legacygift/shared";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: SimulationErrorCode,
    message: string,
    readonly details?: Record<string, boolean | null | number | string>,
  ) {
    super(message);
  }
}

export function sendHttpError(response: Response, error: unknown): void {
  if (error instanceof HttpError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  response.status(500).json({
    error: {
      code: "internal-error",
      message: "The simulation API encountered an unexpected error.",
    },
  });
}
