import { describe, it, expect } from "vitest";

describe("@oracle/ml-core — hello world", () => {
  it("module loads without error", async () => {
    const { chat } = await import("./index.js");
    expect(typeof chat).toBe("function");
  });

  it("FORCE_CLOUD_LLM env var is readable", () => {
    const val = process.env["FORCE_CLOUD_LLM"];
    // Just verify it doesn't throw — value may be undefined in test env
    expect(val === undefined || typeof val === "string").toBe(true);
  });
});
