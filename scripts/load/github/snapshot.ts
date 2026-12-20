import { rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { getCloudflareConfig, type EnvLike } from '../../lib/cloudflare/config';
import { createKvStoreFromEnv, type KvStore } from '../../lib/cloudflare/kv';
import { formatTypeScript } from '../../lib/format';
import { renderGitHubActivityTypeScript } from '../../lib/github/render';
import {
  readGitHubActivitySnapshot,
  type StoredSnapshot,
} from '../../lib/github/snapshot';
import { runAsScript } from '../../lib/run';

const defaultOutputPath = path.join(
  process.cwd(),
  'src/data/GitHubActivity.generated.ts'
);

export function isRequiredSnapshotMode(env: EnvLike = process.env): boolean {
  return ['1', 'true'].includes(
    (env.GITHUB_ACTIVITY_SNAPSHOT_REQUIRED ?? '').toLowerCase()
  );
}

interface LoadOptions {
  env?: EnvLike;
  outputPath?: string;
  createStore?: (env: EnvLike) => KvStore;
  readSnapshot?: (store: KvStore) => Promise<StoredSnapshot | null>;
}

/** Writes through a temporary file so a failed write never leaves a half-written module. */
async function writeAtomically(
  targetPath: string,
  contents: string
): Promise<void> {
  const temporaryPath = `${targetPath}.tmp-${process.pid}`;
  await writeFile(temporaryPath, contents);
  await rename(temporaryPath, targetPath);
}

/** False when Cloudflare is not configured: required mode fails, optional mode keeps the checked-in data. */
function isConfigured(
  env: EnvLike,
  required: boolean,
  targetPath: string
): boolean {
  const config = getCloudflareConfig(env);
  if (config.missing.length === 0) return true;
  if (required) {
    throw new Error(
      `GitHub activity snapshot is required, but Cloudflare KV configuration is incomplete. Missing ${config.missing.join(', ')}`
    );
  }
  console.warn(
    `Cloudflare KV is not configured. Keeping ${path.relative(process.cwd(), targetPath)}`
  );
  return false;
}

function assertSnapshotAbsent(required: boolean): void {
  if (required) {
    throw new Error(
      'GitHub activity snapshot is required, but no successful snapshot exists'
    );
  }
  console.warn(
    'No successful GitHub activity snapshot exists. Keeping checked-in activity data.'
  );
}

export async function loadGitHubActivitySnapshot({
  env = process.env,
  outputPath: targetPath = defaultOutputPath,
  createStore = createKvStoreFromEnv,
  readSnapshot = readGitHubActivitySnapshot,
}: LoadOptions = {}): Promise<void> {
  const required = isRequiredSnapshotMode(env);
  if (!isConfigured(env, required, targetPath)) return;

  const snapshot = await readSnapshot(createStore(env));
  if (!snapshot) return assertSnapshotAbsent(required);

  const output = await formatTypeScript(
    renderGitHubActivityTypeScript(snapshot.repositories),
    targetPath
  );
  await writeAtomically(targetPath, output);
  console.log(
    `Materialized GitHub activity snapshot from ${snapshot.updatedAt}`
  );
}

await runAsScript(import.meta.url, () => loadGitHubActivitySnapshot());
