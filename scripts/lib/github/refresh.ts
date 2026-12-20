import type { KvStore } from '../cloudflare/kv';
import {
  GITHUB_ACTIVITY_USERNAME,
  selectGitHubActivityRepositories,
  validateGitHubActivitySnapshot,
} from './activity';
import { fetchOwnedPublicRepos } from './api';
import {
  readGitHubActivitySnapshot,
  writeGitHubActivitySnapshot,
} from './snapshot';

export type ActivitySyncResult =
  | { status: 'updated'; updatedAt: string }
  | { status: 'stale'; updatedAt: string };

interface ActivitySyncOptions {
  store: KvStore;
  getToken: () => Promise<string | undefined>;
  offlineMode: boolean;
  fetchRepositories?: typeof fetchOwnedPublicRepos;
  now?: () => Date;
}

async function fetchSnapshotRepositories(
  options: Pick<
    ActivitySyncOptions,
    'getToken' | 'offlineMode' | 'fetchRepositories'
  >
) {
  const {
    getToken,
    offlineMode,
    fetchRepositories = fetchOwnedPublicRepos,
  } = options;
  const token = await getToken();
  const owned = await fetchRepositories(GITHUB_ACTIVITY_USERNAME, {
    token,
    offlineMode,
  });
  return validateGitHubActivitySnapshot(
    selectGitHubActivityRepositories(owned)
  );
}

/** Refreshes the stored snapshot; when GitHub fails, the last successful snapshot is retained. */
export async function syncGitHubActivitySnapshot(
  options: ActivitySyncOptions
): Promise<ActivitySyncResult> {
  const { store, now = () => new Date() } = options;
  let repositories;
  try {
    repositories = await fetchSnapshotRepositories(options);
  } catch (error) {
    const previous = await readGitHubActivitySnapshot(store);
    if (!previous) throw error;
    console.warn(
      `GitHub activity refresh failed; retaining last successful snapshot from ${previous.updatedAt}`
    );
    return { status: 'stale', updatedAt: previous.updatedAt };
  }

  const updatedAt = now().toISOString();
  await writeGitHubActivitySnapshot(store, repositories, updatedAt);
  return { status: 'updated', updatedAt };
}
