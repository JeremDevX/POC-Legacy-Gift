import { describe, expect, it } from "vitest";

import { buildHealthPayload } from "../src/app.js";

describe("buildHealthPayload", () => {
  it("returns backend health payload", () => {
    expect(buildHealthPayload()).toEqual({
      status: "ok",
      source: "backend",
    });
  });
});
