import assert from 'node:assert/strict';
import process from 'node:process';
import { parseArgs } from 'node:util';
import {
  cleanSecret,
  createCloudflareClient,
  failureReason,
  type CloudflareClient,
} from '../../lib/cloudflare/client';
import { runAsScript } from '../../lib/run';

// Purge is best-effort: the edge already revalidates HTML (no-store), so this only clears entries
// cached before that shipped. A missing or under-scoped token warns and never fails the deploy.
const WARNINGS = {
  'missing-secrets':
    'CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN unset; skipped purge',
  'request-failed': 'purge request failed; skipped purge',
  'api-rejected':
    'API rejected purge (token needs Zone → Cache Purge); skipped purge',
} as const;

export async function purgeEverything(
  client: CloudflareClient,
  zoneId: string
): Promise<void> {
  await client.cache.purge({ zone_id: zoneId, purge_everything: true });
}

function warn(reason: keyof typeof WARNINGS): void {
  console.log(`::warning::purge-front-door-cache: ${WARNINGS[reason]}`);
}

async function selfCheck(): Promise<void> {
  const calls: unknown[] = [];
  const fake = {
    cache: {
      purge: (params: unknown) => {
        calls.push(params);
        return Promise.resolve({});
      },
    },
  } as unknown as CloudflareClient;
  await purgeEverything(fake, 'abc123');
  assert.deepEqual(calls, [{ zone_id: 'abc123', purge_everything: true }]);
  console.log('purge-front-door-cache: self-check ok');
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      'self-check': { type: 'boolean' },
      'dry-run': { type: 'boolean' },
    },
    strict: true,
  });
  if (values['self-check']) return selfCheck();
  if (values['dry-run']) {
    console.log('purge-front-door-cache: dry-run purge_everything');
    return;
  }

  const zoneId = cleanSecret(process.env.CLOUDFLARE_ZONE_ID);
  const token = cleanSecret(process.env.CLOUDFLARE_API_TOKEN);
  if (!zoneId || !token) return warn('missing-secrets');

  try {
    await purgeEverything(createCloudflareClient(token), zoneId);
  } catch (error) {
    return warn(failureReason(error));
  }
  console.log('purge-front-door-cache: purged everything');
}

await runAsScript(import.meta.url, main);
