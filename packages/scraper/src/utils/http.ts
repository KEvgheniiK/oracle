/**
 * Rate-limited HTTP client with exponential backoff retry.
 * Max 1 req/second, max 3 attempts (1s/2s/4s delays).
 */

const USER_AGENT =
  "ORACLE-Sports-Bot/1.0 (sports prediction research; contact: oracle@example.com)";

type FetchOptions = {
  headers?: Record<string, string>;
  timeoutMs?: number;
};

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  url: string,
  options: FetchOptions = {}
): Promise<string> {
  const maxAttempts = 3;
  const backoffMs = [1000, 2000, 4000] as const;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? 15_000
    );

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          ...options.headers,
        },
      });

      clearTimeout(timeout);

      if (response.status === 429 || response.status >= 500) {
        const delay = backoffMs[attempt] ?? 4000;
        console.warn(
          `HTTP ${response.status} from ${url} — retrying in ${delay}ms (attempt ${attempt + 1}/${maxAttempts})`
        );
        await sleep(delay);
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${url}`);
      }

      return await response.text();
    } catch (err) {
      clearTimeout(timeout);
      if (attempt === maxAttempts - 1) throw err;
      const delay = backoffMs[attempt] ?? 4000;
      console.warn(`Fetch error for ${url} — retrying in ${delay}ms:`, err);
      await sleep(delay);
    }
  }

  throw new Error(`All ${maxAttempts} attempts failed for ${url}`);
}

/** Rate limiter: ensures minimum gap between calls */
export class RateLimiter {
  private lastCall = 0;

  constructor(private readonly minIntervalMs: number) {}

  async throttle(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastCall;
    if (elapsed < this.minIntervalMs) {
      await sleep(this.minIntervalMs - elapsed);
    }
    this.lastCall = Date.now();
  }
}
