import assert from 'node:assert/strict';
import type { TestContext } from 'node:test';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';

export type Env = Record<string, unknown>;

export interface AccessContext {
  request: Request;
  env?: Env;
  next?: () => Promise<Response>;
}

export type Handler = (context: AccessContext) => Promise<Response>;

export const ISSUER = 'https://owner.cloudflareaccess.com';
export const ACCESS_ENV: Env = {
  HEATMAP_ACCESS_ISSUER: ISSUER,
  HEATMAP_ACCESS_AUD: 'report-audience',
  HEATMAP_OWNER_EMAILS: '["owner@example.com"]',
};

export const keys = await generateKeyPair('RS256');
export const wrongKeys = await generateKeyPair('RS256');
export const OWNER_JWK = {
  ...(await exportJWK(keys.publicKey)),
  kid: 'owner-key',
  alg: 'RS256',
  use: 'sig',
};

export function token(
  overrides: Record<string, unknown> = {},
  key: typeof keys.privateKey = keys.privateKey
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    email: 'owner@example.com',
    iss: ISSUER,
    aud: 'report-audience',
    iat: now,
    exp: now + 300,
    ...overrides,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'owner-key' })
    .sign(key);
}

export function request(
  path: string,
  jwt: string | null,
  method = 'GET'
): Request {
  return new Request(`https://dy.tsou.me${path}`, {
    method,
    headers: {
      Accept: 'text/markdown',
      ...(jwt ? { 'Cf-Access-Jwt-Assertion': jwt } : {}),
    },
  });
}

export function noStore(response: Response): void {
  for (const header of [
    'Cache-Control',
    'CDN-Cache-Control',
    'Cloudflare-CDN-Cache-Control',
  ]) {
    assert.equal(response.headers.get(header), 'no-store');
  }
}

/** Serves the owner's JWKS for the issuer and nothing else; any other fetch fails the test. */
export function mockJwks(t: TestContext): void {
  t.mock.method(globalThis, 'fetch', ((url: string | URL | Request) => {
    assert.equal(String(url), `${ISSUER}/cdn-cgi/access/certs`);
    return Promise.resolve(Response.json({ keys: [OWNER_JWK] }));
  }) as typeof fetch);
}

export const neverReached = (): never => {
  throw new Error('origin reached');
};
