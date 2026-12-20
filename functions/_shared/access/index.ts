import { jwtVerify, type JWTPayload } from 'jose';

import type { Env } from '../../env';
import { privateResponse } from '../../../shared/heatmap-private';
import {
  accessConfiguration,
  ownerKeys,
  type AccessConfiguration,
} from './owner';

export { readBoundedJson } from './bounded';
export {
  PRIVATE_HEADERS,
  isPrivateHeatmapPath,
  privateResponse,
} from '../../../shared/heatmap-private';

const SAFE_METHODS = new Set(['GET', 'HEAD']);

function forbidden(request: Request): Response {
  return privateResponse(new Response('Forbidden', { status: 403 }), request);
}

function isOwnerClaim(payload: JWTPayload, owners: readonly string[]): boolean {
  return (
    typeof payload.email === 'string' &&
    owners.includes(payload.email) &&
    Number.isSafeInteger(payload.iat) &&
    (payload.iat as number) <= Math.floor(Date.now() / 1000)
  );
}

/** Verifies the Access token signature and claims, then checks the owner allow-list. */
async function verifyOwner(
  token: string,
  config: AccessConfiguration
): Promise<void> {
  const { payload } = await jwtVerify(token, ownerKeys(config.issuer), {
    algorithms: ['RS256'],
    issuer: config.issuer,
    audience: config.audience,
    requiredClaims: ['exp', 'iat', 'email'],
    clockTolerance: 0,
  });
  if (!isOwnerClaim(payload, config.owners)) throw new Error('Invalid owner');
}

/** Origin boundary: no cookie, identity header, local fixture or dev bypass. */
export async function requireHeatmapOwner(
  request: Request,
  env: Env
): Promise<Response | null> {
  let config: AccessConfiguration;
  try {
    config = accessConfiguration(env);
  } catch {
    console.error('heatmap_access_configuration_unavailable');
    return forbidden(request);
  }
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || token.length > 8192) return forbidden(request);
  try {
    await verifyOwner(token, config);
    return null;
  } catch {
    console.error('heatmap_access_denied');
    return forbidden(request);
  }
}

export function privateMethodResponse(request: Request): Response | null {
  return SAFE_METHODS.has(request.method)
    ? null
    : privateResponse(
        new Response('Method not allowed', {
          status: 405,
          headers: { Allow: 'GET, HEAD' },
        }),
        request
      );
}
