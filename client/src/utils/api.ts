import axios from "axios";

/** One shared axios instance; every request goes to the Gizmo API. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_PUBLIC_API_URL,
});

/**
 * Retries a request a few times with a growing delay. The API can be asleep
 * (free-tier hosting), so the first request after idle often fails or times out.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  { attempts = 5, baseDelayMs = 2000 }: { attempts?: number; baseDelayMs?: number } = {}
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
      }
    }
  }
  throw lastError;
}
