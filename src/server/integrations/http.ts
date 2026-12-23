import 'server-only';

type HttpOutcome =
  | { reached: true; status: number; body: unknown }
  | { reached: false; reason: 'timeout' | 'network' };

interface JsonRequest {
  url: string;
  body: unknown;
  headers?: Record<string, string>;
  timeoutMs: number;
}

export async function postJson(request: JsonRequest): Promise<HttpOutcome> {
  try {
    const response = await fetch(request.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...request.headers },
      body: JSON.stringify(request.body),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(request.timeoutMs),
    });
    return {
      reached: true,
      status: response.status,
      body: await response.json().catch(() => null),
    };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    return { reached: false, reason: timedOut ? 'timeout' : 'network' };
  }
}

export function isTransientStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}
