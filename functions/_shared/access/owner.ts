import { createRemoteJWKSet, customFetch } from 'jose';

import type { Env } from '../../env';
import { readBoundedJson } from './bounded';

export interface AccessConfiguration {
  issuer: string;
  audience: string;
  owners: string[];
}

type JwksResolver = ReturnType<typeof createRemoteJWKSet>;

const jwksResolvers = new Map<string, JwksResolver>();

const unavailable = (): Error => new Error('Access configuration unavailable');

function validOwnerEmail(email: unknown): email is string {
  if (typeof email !== 'string' || email.length > 254 || /\s/.test(email))
    return false;
  const separator = email.indexOf('@');
  if (separator <= 0 || separator !== email.lastIndexOf('@')) return false;
  const domain = email.slice(separator + 1);
  const dot = domain.lastIndexOf('.', domain.length - 2);
  return dot > 0 && dot < domain.length - 1;
}

function isIssuer(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(value)
  );
}

function isAudience(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}

/** The owner list is a JSON array of 1 to 10 valid emails, carried in a bounded string. */
function parseOwners(value: unknown): string[] {
  if (typeof value !== 'string' || value.length > 2048) throw unavailable();
  const owners: unknown = JSON.parse(value);
  if (
    !Array.isArray(owners) ||
    !owners.length ||
    owners.length > 10 ||
    !owners.every(validOwnerEmail)
  )
    throw unavailable();
  return owners;
}

export function accessConfiguration(env: Env): AccessConfiguration {
  const issuer = env.HEATMAP_ACCESS_ISSUER;
  const audience = env.HEATMAP_ACCESS_AUD;
  if (!isIssuer(issuer) || !isAudience(audience)) throw unavailable();
  return { issuer, audience, owners: parseOwners(env.HEATMAP_OWNER_EMAILS) };
}

/** Remote JWKS per issuer, cached in a small LRU so keys refresh without unbounded growth. */
export function ownerKeys(issuer: string): JwksResolver {
  const cached = jwksResolvers.get(issuer);
  if (cached) return cached;
  const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`), {
    timeoutDuration: 3000,
    cacheMaxAge: 300_000,
    [customFetch]: async (url, options) => {
      const response = await fetch(url, options);
      const json = await readBoundedJson(response, {
        maxBytes: 65_536,
        signal: options.signal as AbortSignal,
      });
      const keys =
        typeof json === 'object' && json !== null && 'keys' in json
          ? json.keys
          : undefined;
      if (!Array.isArray(keys) || !keys.length || keys.length > 20)
        throw new Error('Invalid JWKS');
      return Response.json(json);
    },
  });
  if (jwksResolvers.size >= 4) {
    const oldest = jwksResolvers.keys().next().value;
    if (oldest !== undefined) jwksResolvers.delete(oldest);
  }
  jwksResolvers.set(issuer, jwks);
  return jwks;
}
