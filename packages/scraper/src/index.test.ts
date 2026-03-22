import { describe, it, expect } from "vitest";
import { RateLimiter } from "./utils/http.js";

describe("@oracle/scraper — hello world", () => {
  it("RateLimiter is instantiable", () => {
    const limiter = new RateLimiter(1000);
    expect(limiter).toBeDefined();
  });

  it("RateLimiter throttle resolves", async () => {
    const limiter = new RateLimiter(10); // 10ms for tests
    await expect(limiter.throttle()).resolves.toBeUndefined();
  });
});
