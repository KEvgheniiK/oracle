/**
 * ORACLE — Shared TypeScript types and Zod schemas
 */
import { z } from "zod";

// ---------------------------------------------------------------------------
// Prediction output schema (validated with Zod)
// ---------------------------------------------------------------------------
export const PredictionOutputSchema = z.object({
  winner: z.string().min(1),
  confidence_pct: z.number().min(50).max(100),
  method: z.enum(["KO/TKO", "Submission", "Decision", "Draw"]),
  reasoning: z.string().min(10),
  edge_pct: z.number(),
  risk_level: z.enum(["HIGH", "MEDIUM", "LOW"]),
});

export type PredictionOutput = z.infer<typeof PredictionOutputSchema>;

// ---------------------------------------------------------------------------
// API response schemas
// ---------------------------------------------------------------------------
export const ApiErrorSchema = z.object({
  error: z.string(),
  code: z.string(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

// ---------------------------------------------------------------------------
// Odds interval labels
// ---------------------------------------------------------------------------
export const ODDS_INTERVALS = ["T-48h", "T-24h", "T-4h", "closing"] as const;
export type OddsInterval = (typeof ODDS_INTERVALS)[number];

// ---------------------------------------------------------------------------
// Confidence tiers
// ---------------------------------------------------------------------------
export function getConfidenceTier(confidence: number): "LOW" | "MEDIUM" | "HIGH" {
  if (confidence >= 76) return "HIGH";
  if (confidence >= 63) return "MEDIUM";
  return "LOW";
}

// ---------------------------------------------------------------------------
// Implied probability from American odds
// ---------------------------------------------------------------------------
export function americanOddsToImpliedProbability(odds: number): number {
  if (odds > 0) {
    return 100 / (odds + 100);
  }
  return Math.abs(odds) / (Math.abs(odds) + 100);
}
