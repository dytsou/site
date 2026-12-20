import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { api, middleware } from './handlers';
import {
  ACCESS_ENV,
  mockJwks,
  noStore,
  OWNER_JWK,
  request,
  token,
  type AccessContext,
} from './fixture';

const READ_TOKEN = 'secret-read-token';
const REPORT_PATH = '/api/insights/report?mode=overview&range=7d&viewport=all';

const reportEnv = {
  ...ACCESS_ENV,
  HEATMAP_ACCOUNT_ID: 'a'.repeat(32),
  HEATMAP_READ_TOKEN: READ_TOKEN,
};

/** Answers the JWKS request and the analytics SQL calls; SQL is counted and must carry the read token. */
function mockReportApi(
  t: TestContext,
  status: number,
  counter: { sql: number }
): void {
  t.mock.method(globalThis, 'fetch', (async (
    url: string | URL | Request,
    init?: RequestInit
  ) => {
    if (String(url).includes('/certs'))
      return Response.json({ keys: [OWNER_JWK] });
    counter.sql++;
    assert.equal(
      new Headers(init?.headers).get('Authorization'),
      `Bearer ${READ_TOKEN}`
    );
    if (status !== 200) return new Response('secret failure', { status });
    const body = String(init?.body ?? '');
    const data = body.includes(' AS page')
      ? [{ page: '/', count: '3', observed: '2', maxSample: '2' }]
      : [
          {
            date: new Date().toISOString().slice(0, 10),
            count: '3',
            observed: '2',
            maxSample: '2',
          },
        ];
    return Response.json({ data, rows: data.length });
  }) as typeof fetch);
}

test('allowed signed owner reads the actual API through the Pages chain', async (t) => {
  const counter = { sql: 0 };
  mockReportApi(t, 200, counter);
  const context: AccessContext = {
    request: request(REPORT_PATH, await token()),
    env: reportEnv,
  };

  const response = await middleware({ ...context, next: () => api(context) });

  assert.equal(response.status, 200);
  noStore(response);
  assert.equal(((await response.json()) as { total: number }).total, 3);
  assert.equal(counter.sql, 2);
});

test('failed analytics reads return unavailable without credentials', async (t) => {
  mockReportApi(t, 503, { sql: 0 });
  const context: AccessContext = {
    request: request(REPORT_PATH, await token()),
    env: reportEnv,
  };

  const unavailable = await api(context);

  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { status: 'unavailable' });
  noStore(unavailable);
});

test('invalid report queries are rejected before any analytics call', async (t) => {
  mockJwks(t);
  for (const query of [
    'mode=page&page=%27DROP&range=7d&viewport=all',
    'mode=overview&range=7d&range=90d&viewport=all',
    'mode=overview&range=7d&viewport=all&sql=SELECT',
  ]) {
    const invalid = await api({
      request: request(`/api/insights/report?${query}`, await token()),
      env: reportEnv,
    });
    assert.equal(invalid.status, 400);
    noStore(invalid);
  }
});
