import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { firstSuccessful } from '../../lib/fallback';
import { distDir } from '../build/dist';
import {
  ENDPOINTS,
  validateDocument,
  type DiscoveryEndpoint,
} from './endpoints';

const DOCTYPE = '<!DOCTYPE';

async function verifyLocal(): Promise<void> {
  await Promise.all(
    ENDPOINTS.map(async (endpoint) => {
      const relative = endpoint.path.replace(/^\//, '');
      const body = await readFile(path.join(distDir, relative), 'utf8');
      if (body.trimStart().startsWith(DOCTYPE)) {
        throw new Error(`dist/${relative} is HTML, expected JSON`);
      }
      validateDocument(endpoint, JSON.parse(body) as Record<string, unknown>);
    })
  );
}

async function verifyEndpointRemote(
  origin: string,
  endpoint: DiscoveryEndpoint
): Promise<void> {
  const res = await fetch(`${origin}${endpoint.path}`);
  const contentType = res.headers.get('content-type') ?? '';
  const body = await res.text();

  if (!res.ok) throw new Error(`${endpoint.path} returned ${res.status}`);
  if (body.trimStart().startsWith(DOCTYPE)) {
    throw new Error(`${endpoint.path} returned HTML instead of JSON`);
  }
  if (!contentType.includes('application/json')) {
    throw new Error(
      `${endpoint.path} expected application/json, got ${contentType || '(none)'}`
    );
  }
  validateDocument(endpoint, JSON.parse(body) as Record<string, unknown>);
}

async function verifyAuthMarkdown(origin: string): Promise<void> {
  const res = await fetch(`${origin}/auth.md`);
  const contentType = res.headers.get('content-type') ?? '';
  const body = await res.text();

  if (!res.ok) throw new Error(`/auth.md returned ${res.status}`);
  if (!contentType.includes('text/markdown')) {
    throw new Error(
      `/auth.md expected text/markdown, got ${contentType || '(none)'}`
    );
  }
  if (!body.includes('Protected Resource Metadata')) {
    throw new Error('/auth.md missing discovery section');
  }
}

async function verifyRemote(baseUrl: string): Promise<void> {
  const origin = new URL(baseUrl).origin;
  await Promise.all(
    ENDPOINTS.map((endpoint) => verifyEndpointRemote(origin, endpoint))
  );
  await verifyAuthMarkdown(origin);
}

function siteUrlCandidates(): string[] {
  return [
    process.env.SITE_URL,
    process.env.PAGES_URL,
    'https://dy.tsou.me',
    'https://dy-tsou-me.pages.dev',
  ].filter((url): url is string => Boolean(url));
}

async function verifySite(siteUrl: string): Promise<void> {
  await verifyRemote(siteUrl);
  console.log(`✓ agent discovery OK (${new URL(siteUrl).origin})`);
}

export async function verifyAgentDiscovery({
  local,
}: {
  local: boolean;
}): Promise<void> {
  if (local) {
    await verifyLocal();
    console.log('✓ agent discovery artifacts OK (dist)');
    return;
  }
  await firstSuccessful(
    siteUrlCandidates(),
    verifySite,
    'No site URLs configured for agent discovery'
  );
}
