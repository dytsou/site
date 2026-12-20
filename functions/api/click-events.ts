import {
  MAX_EVENT_BYTES,
  validateHeatmapEvent,
  type HeatmapEvent,
} from '../../shared/heatmap-contract';
import { toHeatmapDataPoint } from '../_shared/heatmap-storage';
import type { Env } from '../env';

const noStore = {
  'Cache-Control': 'no-store',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
};

function response(
  status: number,
  headers: Record<string, string> = {}
): Response {
  const body = status >= 500 ? 'Service unavailable' : 'Invalid request';
  return new Response(status === 204 ? null : body, {
    status,
    headers: { ...noStore, ...headers },
  });
}

function publicOrigins(config: unknown): string[] | null {
  if (typeof config !== 'string' || config.length > 2048) return null;
  try {
    const values: unknown = JSON.parse(config);
    if (!Array.isArray(values) || values.length === 0 || values.length > 10)
      return null;
    if (
      !values.every((value: unknown) => {
        if (typeof value !== 'string') return false;
        const url = new URL(value);
        return url.protocol === 'https:' && url.origin === value;
      })
    )
      return null;
    return values as string[];
  } catch {
    return null;
  }
}

class RequestTooLargeError extends Error {}

/** Rejects a declared body larger than one event before any bytes are read. */
function assertDeclaredLength(request: Request): void {
  const length = request.headers.get('Content-Length');
  if (length !== null && Number(length) > MAX_EVENT_BYTES)
    throw new RequestTooLargeError();
}

/** Reads the body as UTF-8 text, aborting as soon as it exceeds the event limit. */
async function readBodyText(request: Request): Promise<string> {
  if (!request.body) throw new TypeError('Missing body');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let json = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_EVENT_BYTES) throw new RequestTooLargeError();
      json += decoder.decode(value, { stream: true });
    }
    json += decoder.decode();
  } catch (error) {
    if (error instanceof RequestTooLargeError) {
      // Stop consuming oversized uploads. Cancellation failures do not change
      // rejection or expose stream errors to the caller.
      await reader.cancel().catch(() => {});
    }
    throw error;
  } finally {
    reader.releaseLock();
  }
  return json;
}

async function readEvent(request: Request): Promise<HeatmapEvent> {
  assertDeclaredLength(request);
  return validateHeatmapEvent(JSON.parse(await readBodyText(request)));
}

function mediaType(request: Request): string | undefined {
  return request.headers
    .get('Content-Type')
    ?.split(';')[0]
    ?.trim()
    .toLowerCase();
}

/** The rejection for a request that must not reach the binding, or null. */
function rejectIngestion(request: Request, env: Env): Response | null {
  if (request.method !== 'POST') return response(405, { Allow: 'POST' });
  const origins = publicOrigins(env.HEATMAP_PUBLIC_ORIGINS);
  if (!origins) {
    console.error('heatmap_ingestion_configuration_unavailable');
    return response(503);
  }
  if (!origins.includes(request.headers.get('Origin') ?? ''))
    return response(403);
  if (mediaType(request) !== 'application/json') return response(415);
  return null;
}

/** One accepted event makes one synchronous binding call; no retries, no dedup. */
function writeEvent(env: Env, event: HeatmapEvent): Response {
  const binding = env.CLICK_EVENTS;
  if (typeof binding?.writeDataPoint !== 'function') {
    console.error('heatmap_ingestion_binding_unavailable');
    return response(503);
  }
  try {
    binding.writeDataPoint(toHeatmapDataPoint(event));
  } catch {
    console.error('heatmap_ingestion_write_failed');
    return response(503);
  }
  return response(204);
}

/**
 * Public, write-only route. Origin is checked against configured public site
 * origins because the canonical front door forwards to a pages.dev hostname.
 * No request headers, event data or exception details enter operational logs.
 */
export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const rejection = rejectIngestion(request, env);
  if (rejection) return rejection;
  let event: HeatmapEvent;
  try {
    event = await readEvent(request);
  } catch (error) {
    return response(error instanceof RequestTooLargeError ? 413 : 400);
  }
  return writeEvent(env, event);
};
