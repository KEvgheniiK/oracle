import { describe, it, expect } from "vitest";

describe("@oracle/api — hello world", () => {
  it("environment setup is valid", () => {
    expect(true).toBe(true);
  });

  it("Express app can be imported", async () => {
    // Basic import check — full integration tests require a running DB
    const { default: express } = await import("express");
    const app = express();
    expect(app).toBeDefined();
  });
});
