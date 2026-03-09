import { describe, expect, it } from "vitest";

import { buildHealthPayload } from "../src/services/health.service.js";

describe("buildHealthPayload", () => {
  it("returns backend health payload", () => {
    expect(buildHealthPayload()).toEqual({
      status: "ok",
      source: "backend",
    });
  });
});
