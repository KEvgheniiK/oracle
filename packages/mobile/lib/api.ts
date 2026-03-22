/**
 * ORACLE API client — typed wrapper for all REST endpoints
 */
import type { Fighter, Event, Fight, Prediction, OddsSnapshot } from "@oracle/shared";

const BASE_URL =
  process.env["EXPO_PUBLIC_API_URL"] ?? "http://localhost:3000";
const API_KEY = process.env["EXPO_PUBLIC_API_KEY"] ?? "";

type FightDetail = {
  fight: Fight;
  fighterA: Fighter | null;
  fighterB: Fighter | null;
  event: Event | null;
  prediction: Prediction | null;
  odds: OddsSnapshot[];
};

type AccuracyStats = {
  total: number;
  correct: number;
  accuracy_pct: number;
};

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(error.error ?? `API error ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getEvents: () => apiFetch<(Event & { fights: Partial<Fight>[] })[]>("/events"),

  getFight: (id: number) => apiFetch<FightDetail>(`/fights/${id}`),

  getOddsHistory: (fightId: number) =>
    apiFetch<OddsSnapshot[]>(`/fights/${fightId}/odds-history`),

  triggerPrediction: (fightId: number) =>
    apiFetch<Prediction>(`/predictions/${fightId}`, { method: "POST" }),

  getPrediction: (fightId: number) =>
    apiFetch<Prediction>(`/predictions/${fightId}`),

  getAccuracy: () => apiFetch<AccuracyStats>("/accuracy"),
};
