import { describe, it, expect } from "vitest";

describe("@oracle/mobile — hello world", () => {
  it("API base URL resolves", () => {
    const baseUrl = process.env["EXPO_PUBLIC_API_URL"] ?? "http://localhost:3000";
    expect(baseUrl).toContain("http");
  });

  it("environment is node (non-RN) for unit tests", () => {
    expect(typeof process).toBe("object");
  });
});
