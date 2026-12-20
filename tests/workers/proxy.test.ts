import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../../workers/front-door/src/index';

type WorkerEnv = Parameters<typeof worker.fetch>[1];
const fetchWorker = (request: Request) =>
  worker.fetch(request, {} as WorkerEnv);

test('canonical ingestion preserves method, body and Origin through the Pages proxy', async (t) => {
  const body = '{"version":1,"target":"home.projects"}';
  let received: Request | undefined;
  t.mock.method(
    globalThis,
    'fetch',
    async (target: string | URL | Request, init?: RequestInit) => {
      received = new Request(target, init);
      return new Response(null, {
        status: 204,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
  );

  const response = await fetchWorker(
    new Request('https://dy.tsou.me/api/click-events', {
      method: 'POST',
      body,
      headers: {
        Origin: 'https://dy.tsou.me',
        'Content-Type': 'application/json',
      },
    })
  );

  assert.equal(response.status, 204);
  assert.equal(received?.url, 'https://dy-tsou-me.pages.dev/api/click-events');
  assert.equal(received?.method, 'POST');
  assert.equal(received?.headers.get('Origin'), 'https://dy.tsou.me');
  assert.equal(received?.headers.get('Content-Type'), 'application/json');
  assert.equal(await received?.text(), body);
});

test('ingestion proxy failures stay generic and non-cacheable', async (t) => {
  for (const outcome of ['exception', 503] as const) {
    t.mock.method(globalThis, 'fetch', async () => {
      if (outcome === 'exception') throw new Error('secret-upstream');
      return new Response('secret-upstream', { status: outcome });
    });

    const response = await fetchWorker(
      new Request('https://dy.tsou.me/api/click-events', {
        method: 'POST',
        body: '{}',
      })
    );

    assert.equal(response.status, 502);
    assert.equal(await response.text(), 'Bad Gateway');
    for (const header of [
      'Cache-Control',
      'CDN-Cache-Control',
      'Cloudflare-CDN-Cache-Control',
    ]) {
      assert.equal(response.headers.get(header), 'no-store');
    }
  }
});
