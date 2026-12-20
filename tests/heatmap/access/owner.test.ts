import assert from 'node:assert/strict';
import { test } from 'node:test';
import { api, middleware, page } from './handlers';
import {
  ACCESS_ENV,
  mockJwks,
  neverReached,
  noStore,
  request,
  token,
  wrongKeys,
  type Env,
  type Handler,
} from './fixture';

async function assertDenied(
  handler: Handler,
  jwt: string | null,
  env: Env
): Promise<void> {
  const path =
    handler === api
      ? '/api/insights/report?mode=overview&range=7d&viewport=all'
      : '/insights/index.html';
  const response = await handler({
    request: request(path, jwt),
    env,
    next: neverReached,
  });
  assert.equal(response.status, 403);
  noStore(response);
  assert.doesNotMatch(await response.text(), /owner@example|report-audience/);
}

test('signed owner reaches HTML through actual middleware and route chain with private headers', async (t) => {
  mockJwks(t);
  for (const path of [
    '/insights',
    '/insights/',
    '/insights/index.html',
    '/insights/child/index.html',
  ]) {
    let served = 0;
    const context = {
      request: request(path, await token()),
      env: ACCESS_ENV,
      next: async () => {
        served++;
        return new Response('<html>private</html>', {
          headers: {
            'Content-Type': 'text/html',
            'Cache-Control': 'public',
            'X-Origin': 'preserved',
          },
        });
      },
    };
    const response = await middleware({
      ...context,
      next: () => page(context),
    });
    assert.equal(response.status, 200);
    assert.equal(served, 1);
    assert.equal(response.headers.get('X-Origin'), 'preserved');
    noStore(response);
    assert.equal(await response.text(), '<html>private</html>');
  }
});

test('forged, expired, wrong issuer/audience/email and malformed tokens fail closed', async (t) => {
  mockJwks(t);
  const cases: [string | null, Env][] = [
    ['bad.jwt', ACCESS_ENV],
    [await token({ exp: 1 }), ACCESS_ENV],
    [await token({ iss: 'https://evil.example' }), ACCESS_ENV],
    [await token({ aud: 'other' }), ACCESS_ENV],
    [await token({ email: 'other@example.com' }), ACCESS_ENV],
    [await token({}, wrongKeys.privateKey), ACCESS_ENV],
  ];
  for (const handler of [middleware, page, api]) {
    for (const [jwt, env] of cases) await assertDenied(handler, jwt, env);
  }
});

test('a missing header or a missing Access setting fails closed for every handler', async (t) => {
  mockJwks(t);
  const cases: [string | null, Env][] = [
    [null, ACCESS_ENV],
    [await token({ exp: undefined }), ACCESS_ENV],
    [await token(), {}],
  ];
  for (const handler of [middleware, page, api]) {
    for (const [jwt, env] of cases) await assertDenied(handler, jwt, env);
  }
});
