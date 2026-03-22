import { describe, it, expect } from "vitest";
import {
  PredictionOutputSchema,
  getConfidenceTier,
  americanOddsToImpliedProbability,
  ODDS_INTERVALS,
} from "./index.js";

describe("@oracle/shared — hello world", () => {
  it("exports PredictionOutputSchema", () => {
    expect(PredictionOutputSchema).toBeDefined();
  });

  it("getConfidenceTier returns correct tier", () => {
    expect(getConfidenceTier(55)).toBe("LOW");
    expect(getConfidenceTier(70)).toBe("MEDIUM");
    expect(getConfidenceTier(80)).toBe("HIGH");
  });

  it("americanOddsToImpliedProbability works for positive odds", () => {
    const prob = americanOddsToImpliedProbability(150);
    expect(prob).toBeCloseTo(0.4, 1);
  });

  it("americanOddsToImpliedProbability works for negative odds", () => {
    const prob = americanOddsToImpliedProbability(-150);
    expect(prob).toBeCloseTo(0.6, 1);
  });

  it("ODDS_INTERVALS has all 4 intervals", () => {
    expect(ODDS_INTERVALS).toHaveLength(4);
    expect(ODDS_INTERVALS).toContain("closing");
  });
});
