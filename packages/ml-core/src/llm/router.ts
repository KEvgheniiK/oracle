/**
 * ORC-008: LLM Router — Ollama local + Claude API fallback
 * Single interface for all prediction code.
 * Primary: Ollama llama3:8b (8s timeout)
 * Fallback: Claude claude-sonnet-4-20250514
 */
import { callOllama } from "./ollama.js";
import { callClaude } from "./claude.js";

export async function chat(prompt: string, system: string): Promise<string> {
  const forceCloud = process.env["FORCE_CLOUD_LLM"] === "true";

  if (!forceCloud) {
    try {
      const result = await callOllama(prompt, system, 8000);
      console.log("LLM: ollama/llama3:8b");
      return result;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.warn(`Ollama unavailable (${reason}) — falling back to Claude`);
    }
  }

  const result = await callClaude(prompt, system);
  console.log("LLM: claude-sonnet-4");
  return result;
}
