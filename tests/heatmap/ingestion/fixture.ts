import assert from 'node:assert/strict';
import { onRequest } from '../../../functions/api/click-events';

export const ORIGIN = 'https://dy.tsou.me';
export const ORIGINS = JSON.stringify([ORIGIN, 'https://dy-tsou-me.pages.dev']);

export type ClickContext = Parameters<typeof onRequest>[0];
export type Writes = {
  indexes: string[];
  blobs?: string[];
  doubles: number[];
}[];

export function pointer() {
  return {
    version: 1,
    page: '/',
    target: 'home.projects',
    layout: 'home-v1',
    build: 'abcdef1234567',
    viewport: 'narrow',
    theme: 'light',
    state: 'default',
    kind: 'pointer',
    time: Date.now(),
    x: 0,
    y: 15,
    pageX: 40,
    pageY: 200,
  };
}

export function request(
  body: BodyInit | null | undefined = JSON.stringify(pointer()),
  options: RequestInit = {}
): Request {
  return new Request('https://dy-tsou-me.pages.dev/api/click-events', {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body,
    ...options,
  });
}

/** A Pages context whose CLICK_EVENTS binding records every data point it receives. */
export function context(req: Request, overrides: Record<string, unknown> = {}) {
  const writes: Writes = [];
  const env = {
    HEATMAP_PUBLIC_ORIGINS: ORIGINS,
    CLICK_EVENTS: {
      writeDataPoint: (point: Writes[number]) => writes.push(point),
    },
    ...overrides,
  };
  return { writes, request: req, env } as unknown as ClickContext & {
    writes: Writes;
  };
}

function expectedBody(status: number): string {
  if (status === 204) return '';
  return status >= 500 ? 'Service unavailable' : 'Invalid request';
}

export async function assertResponse(
  response: Response,
  status: number
): Promise<void> {
  assert.equal(response.status, status);
  for (const header of [
    'Cache-Control',
    'CDN-Cache-Control',
    'Cloudflare-CDN-Cache-Control',
  ]) {
    assert.equal(response.headers.get(header), 'no-store');
  }
  assert.equal(await response.text(), expectedBody(status));
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
}
