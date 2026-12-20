import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { exportJWK, SignJWT } from 'jose';
import { page } from './handlers';
import {
  ACCESS_ENV,
  ISSUER,
  mockJwks,
  neverReached,
  noStore,
  request,
  token,
  wrongKeys,
  type Env,
} from './fixture';

const pastOrFuture = (seconds: number) =>
  Math.floor(Date.now() / 1000) + seconds;

async function hs256Token(): Promise<string> {
  return new SignJWT({
    email: 'owner@example.com',
    iss: ISSUER,
    aud: 'report-audience',
    exp: pastOrFuture(300),
    iat: pastOrFuture(0),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .sign(new TextEncoder().encode('a'.repeat(32)));
}

test('every Access setting is required before any owner check succeeds', async (t) => {
  mockJwks(t);
  for (const name of Object.keys(ACCESS_ENV)) {
    const incomplete: Env = { ...ACCESS_ENV };
    delete incomplete[name];
    const response = await page({
      request: request('/insights/', await token()),
      env: incomplete,
      next: neverReached,
    });
    assert.equal(response.status, 403, `missing ${name}`);
  }
});

test('malformed owner lists and non-HTTPS issuers deny even with a valid token', async (t) => {
  mockJwks(t);
  for (const config of [
    { ...ACCESS_ENV, HEATMAP_OWNER_EMAILS: '[]' },
    {
      ...ACCESS_ENV,
      HEATMAP_ACCESS_ISSUER: 'http://owner.cloudflareaccess.com',
    },
    { ...ACCESS_ENV, HEATMAP_OWNER_EMAILS: 'bad-json' },
  ]) {
    const response = await page({
      request: request('/insights/', await token()),
      env: config,
    });
    assert.equal(response.status, 403);
  }
});

test('future issuance, unsigned, HS256, and oversized tokens are denied', async (t) => {
  mockJwks(t);
  for (const jwt of [
    await token({ iat: pastOrFuture(300) }),
    await hs256Token(),
    'eyJhbGciOiJub25lIn0.eyJlbWFpbCI6Im93bmVyQGV4YW1wbGUuY29tIn0.',
    'a'.repeat(8193),
  ]) {
    const response = await page({
      request: request('/insights/', jwt),
      env: ACCESS_ENV,
    });
    assert.equal(response.status, 403);
  }
});

test('fresh JWKS failures and invalid configuration never fall through to assets', async (t: TestContext) => {
  const failures = [
    new Response('bad-json'),
    Response.json({ keys: [] }),
    Response.json({ keys: [await exportJWK(wrongKeys.publicKey)] }),
    new Response('secret', { status: 503 }),
  ];
  for (const [index, failure] of failures.entries()) {
    const testIssuer = `https://fail-${index}.cloudflareaccess.com`;
    t.mock.method(globalThis, 'fetch', (async () =>
      failure.clone()) as typeof fetch);
    const result = await page({
      request: request('/insights/', await token({ iss: testIssuer })),
      env: { ...ACCESS_ENV, HEATMAP_ACCESS_ISSUER: testIssuer },
      next: neverReached,
    });
    assert.equal(result.status, 403);
    noStore(result);
  }
});
