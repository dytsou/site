import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { runAsVerifier } from '../lib/run';
import {
  assert,
  isHttpsUrl,
  isOwnerRepo,
  isSlashPath,
  toSafeRepoPath,
} from '../lib/verify';

function validateEntry(entry: unknown, index: number): void {
  assert(
    entry && typeof entry === 'object',
    `entry ${index} must be an object`
  );
  const record = entry as Record<string, unknown>;

  assert(
    isSlashPath(record.pathPrefix),
    `entry ${index}: pathPrefix must start with /`
  );
  assert(
    isHttpsUrl(record.backend),
    `entry ${index}: backend must be https URL`
  );
  assert(
    typeof record.stripPrefix === 'string',
    `entry ${index}: stripPrefix required`
  );
  assert(
    isOwnerRepo(record.ownerRepo),
    `entry ${index}: ownerRepo must be owner/repo`
  );
  assert(
    record.kind === 'site' || record.kind === 'page',
    `entry ${index}: kind must be site or page`
  );
  if (record.previewUrl !== undefined) {
    assert(
      isHttpsUrl(record.previewUrl),
      `entry ${index}: previewUrl must be https URL`
    );
  }
}

function assertUniquePrefixes(manifest: unknown[]): void {
  const prefixes = new Set<string>();
  manifest.forEach((entry, index) => {
    validateEntry(entry, index);
    const pathPrefix = String((entry as { pathPrefix: string }).pathPrefix);
    assert(!prefixes.has(pathPrefix), `duplicate pathPrefix ${pathPrefix}`);
    prefixes.add(pathPrefix);
  });
  assert(prefixes.has('/'), 'route-manifest must include a / route');
}

export async function verifyRouteManifest(): Promise<void> {
  const repoRoot = process.cwd();
  const schemaPath = toSafeRepoPath(
    repoRoot,
    'schema/route-manifest.schema.json'
  );
  const manifestPath = toSafeRepoPath(repoRoot, 'src/data/route-manifest.json');

  await readFile(schemaPath, 'utf8');
  const manifest: unknown = JSON.parse(await readFile(manifestPath, 'utf8'));
  assert(Array.isArray(manifest), 'route-manifest must be a JSON array');
  assert(manifest.length > 0, 'route-manifest must have at least one route');
  assertUniquePrefixes(manifest);

  console.log('✓ verify-route-manifest passed');
}

await runAsVerifier(
  import.meta.url,
  'verify-route-manifest',
  verifyRouteManifest
);
