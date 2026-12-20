import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest } from '../../functions/api/click-events';
import worker from '../../workers/front-door/src/index';

type ClickContext = Parameters<typeof onRequest>[0];
type WorkerEnv = Parameters<typeof worker.fetch>[1];
type Write = { indexes: string[]; doubles: number[] };

const fetchWorker = (request: Request) =>
  worker.fetch(request, {} as WorkerEnv);

const CLICK_EVENT = {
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
  x: 2,
  y: 3,
  pageX: 100,
  pageY: 200,
};

/** Stubs the Pages proxy target so each request runs the real click handler against `writes`. */
function routeToHandler(writes: Write[]) {
  return (target: string | URL | Request, init?: RequestInit) =>
    onRequest({
      request: new Request(target, init),
      env: {
        HEATMAP_PUBLIC_ORIGINS:
          '["https://dy.tsou.me", "https://dy-tsou-me.pages.dev"]',
        CLICK_EVENTS: { writeDataPoint: (point: Write) => writes.push(point) },
      },
    } as unknown as ClickContext);
}

test('canonical body and allowed Origin reach the real ingestion handler; unrelated Origin fails', async (t) => {
  const writes: Write[] = [];
  t.mock.method(globalThis, 'fetch', routeToHandler(writes) as typeof fetch);

  for (const [origin, status] of [
    ['https://dy.tsou.me', 204],
    ['https://unrelated.example', 403],
  ] as const) {
    const response = await fetchWorker(
      new Request('https://dy.tsou.me/api/click-events', {
        method: 'POST',
        body: JSON.stringify(CLICK_EVENT),
        headers: {
          Origin: origin,
          'Content-Type': 'application/json',
          Cookie: 'secret-cookie',
        },
      })
    );
    assert.equal(response.status, status);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
  }

  assert.equal(writes.length, 1);
  assert.deepEqual(writes[0]?.indexes, ['/']);
  assert.deepEqual(writes[0]?.doubles, [1, CLICK_EVENT.time, 2, 3, 100, 200]);
  assert.equal(JSON.stringify(writes).includes('secret'), false);
});
