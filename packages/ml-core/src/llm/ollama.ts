/**
 * Ollama LLM client — primary local LLM (Llama 3 8B)
 */

const OLLAMA_BASE_URL =
  process.env["OLLAMA_BASE_URL"] ?? "http://localhost:11434";
const MODEL = "llama3:8b";

export async function callOllama(
  prompt: string,
  system: string,
  timeoutMs = 8000
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Ollama HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      message?: { content?: string };
    };
    const content = data.message?.content;
    if (!content) throw new Error("Ollama returned empty response");

    return content;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}
