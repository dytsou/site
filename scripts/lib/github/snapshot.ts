import type { KvStore } from '../cloudflare/kv';
import { validateGitHubActivitySnapshot, type ActivityRepo } from './activity';

export const GITHUB_ACTIVITY_SNAPSHOT_KEY = 'recent-github-activity';

export interface StoredSnapshot {
  repositories: ActivityRepo[];
  updatedAt: string;
}

interface StoredDocument {
  repositories?: unknown;
  updatedAt?: unknown;
}

function isUpdatedAt(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export async function writeGitHubActivitySnapshot(
  store: KvStore,
  repositories: unknown,
  updatedAt: string
): Promise<void> {
  const validated = validateGitHubActivitySnapshot(repositories);
  await store.putJson(GITHUB_ACTIVITY_SNAPSHOT_KEY, {
    repositories: validated,
    updatedAt,
  });
}

export async function readGitHubActivitySnapshot(
  store: KvStore
): Promise<StoredSnapshot | null> {
  const stored = await store.getJson<StoredDocument>(
    GITHUB_ACTIVITY_SNAPSHOT_KEY
  );
  if (!stored) return null;

  const repositories = validateGitHubActivitySnapshot(stored.repositories);
  if (!isUpdatedAt(stored.updatedAt)) {
    throw new Error('GitHub activity snapshot has no valid update timestamp');
  }
  return { repositories, updatedAt: stored.updatedAt };
}
