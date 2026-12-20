import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { parseArgs } from 'node:util';
import {
  cleanSecret,
  createCloudflareClient,
  failureReason,
  type CloudflareClient,
} from '../../lib/cloudflare/client';
import { runAsScript } from '../../lib/run';
import {
  bareMountRedirectRules,
  mergeManagedRedirectRules,
  type RedirectRule,
} from './rules';

const PHASE = 'http_request_dynamic_redirect';
const WARNINGS = {
  'missing-secrets':
    'CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN unset; skipped bare-mount redirects',
  'request-failed': 'bare-mount redirect sync request failed; skipped',
  'api-rejected':
    'API rejected bare-mount redirect sync (token needs Dynamic URL Redirects Write); skipped',
} as const;

function warn(reason: keyof typeof WARNINGS): void {
  console.log(`::warning::sync-bare-mount-redirects: ${WARNINGS[reason]}`);
}

async function syncEntrypoint(
  client: CloudflareClient,
  zoneId: string,
  managed: RedirectRule[]
): Promise<void> {
  const current = await client.rulesets.phases.get(PHASE, { zone_id: zoneId });
  const rules = mergeManagedRedirectRules(current?.rules ?? [], managed);
  await client.rulesets.phases.update(PHASE, {
    zone_id: zoneId,
    rules: rules as Parameters<
      CloudflareClient['rulesets']['phases']['update']
    >[1]['rules'],
  });
}

function selfCheck(): void {
  const rules = bareMountRedirectRules(
    [{ pathPrefix: '/resume/' }, { pathPrefix: '/cal/' }, { pathPrefix: '/' }],
    'https://dy.tsou.me'
  );
  assert.equal(rules.length, 2);
  assert.equal(rules[0]?.ref, 'subpath-deploy-bare-resume');
  const merged = mergeManagedRedirectRules(
    [
      { ref: 'subpath-deploy-bare-resume', expression: 'old' },
      { ref: 'user-rule', expression: 'x' },
    ],
    rules
  );
  assert.equal(merged.length, 3);
  console.log('sync-bare-mount-redirects: self-check ok');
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

  const origin = process.env.SITE_URL || 'https://dy.tsou.me';
  const manifest = JSON.parse(
    await readFile('src/data/route-manifest.json', 'utf8')
  ) as {
    pathPrefix: string;
  }[];
  const managed = bareMountRedirectRules(manifest, origin);

  if (values['dry-run']) {
    console.log(
      'sync-bare-mount-redirects: dry-run',
      managed.map((rule) => rule.ref).join(', ')
    );
    return;
  }

  const zoneId = cleanSecret(process.env.CLOUDFLARE_ZONE_ID);
  const token = cleanSecret(process.env.CLOUDFLARE_API_TOKEN);
  if (!zoneId || !token) return warn('missing-secrets');

  try {
    await syncEntrypoint(createCloudflareClient(token), zoneId, managed);
  } catch (error) {
    return warn(failureReason(error));
  }
  console.log(
    `sync-bare-mount-redirects: synced ${managed.length} bare-mount redirect(s)`
  );
}

await runAsScript(import.meta.url, main);
