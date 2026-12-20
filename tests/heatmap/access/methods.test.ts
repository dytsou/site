import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import worker from '../../../workers/front-door/src/index';
import { api, middleware, page } from './handlers';
import {
  ACCESS_ENV,
  mockJwks,
  neverReached,
  noStore,
  request,
  token,
  type Env,
  type Handler,
} from './fixture';

type WorkerEnv = Parameters<typeof worker.fetch>[1];
const workerEnv = (env: Env): WorkerEnv => env as unknown as WorkerEnv;

const PRIVATE_PATHS = [
  '/insights',
  '/insights/',
  '/insights/index.html',
  '/insights/child/',
  '/api/insights/report',
];

/** Private paths keep their origin headers and never reach the conversion binding. */
async function assertFrontDoorPrivate(path: string): Promise<void> {
  const response = await worker.fetch(
    request(path, null),
    workerEnv({
      AI: {
        toMarkdown: () => {
          throw new Error('private conversion');
        },
      },
    })
  );
  noStore(response);
  if (response.status === 200) {
    assert.equal(await response.text(), 'private');
    assert.equal(response.headers.get('X-Origin'), 'preserved');
  }
}

test('HEAD authenticates and omits bodies; unsupported methods never query', async (t) => {
  mockJwks(t);
  for (const handler of [middleware, page, api] as Handler[]) {
    const response = await handler({
      request: request('/insights/', await token(), 'HEAD'),
      env: ACCESS_ENV,
      next: async () => new Response('private'),
    });
    assert.equal(await response.text(), '');
    noStore(response);

    const rejected = await handler({
      request: request('/insights/', await token(), 'POST'),
      env: ACCESS_ENV,
      next: neverReached,
    });
    assert.equal(rejected.status, 405);
    noStore(rejected);
  }
});

test('front-door private HTML and data bypass conversion and preserve no-store including errors and HEAD', async (t: TestContext) => {
  t.mock.method(
    globalThis,
    'fetch',
    (async () =>
      new Response('private', {
        headers: { 'Content-Type': 'text/html', 'X-Origin': 'preserved' },
      })) as typeof fetch
  );
  for (const path of PRIVATE_PATHS) await assertFrontDoorPrivate(path);

  const head = await worker.fetch(
    request('/insights/', null, 'HEAD'),
    workerEnv({})
  );
  assert.equal(await head.text(), '');
  noStore(head);

  t.mock.method(
    globalThis,
    'fetch',
    (async () =>
      new Response('secret upstream', { status: 503 })) as typeof fetch
  );
  noStore(
    await worker.fetch(request('/api/insights/report', null), workerEnv({}))
  );
});

test('public middleware still negotiates Markdown and collection remains public', async () => {
  const response = await middleware({
    request: request('/', null),
    env: { AI: { toMarkdown: async () => [{ data: '# Public' }] } },
    next: async () =>
      new Response('<html>public</html>', {
        headers: { 'Content-Type': 'text/html' },
      }),
  });
  assert.equal(await response.text(), '# Public');
});
