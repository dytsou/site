import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  readGitHubActivitySnapshot,
  writeGitHubActivitySnapshot,
} from '../../../scripts/lib/github/snapshot';
import { syncGitHubActivitySnapshot } from '../../../scripts/lib/github/refresh';
import { fakeStore, SITE_REPOSITORY, SNAPSHOT_TIME } from './fixtures';

const STORED = { repositories: [SITE_REPOSITORY], updatedAt: SNAPSHOT_TIME };
const failingFetch = async (): Promise<never> => {
  throw new Error('GitHub unavailable');
};

test('snapshot helpers write and read one validated last-success document', async () => {
  const written = new Map<string, unknown>();
  const store = {
    getJson: async <T>(key: string) => (written.get(key) ?? null) as T | null,
    putJson: async (key: string, value: unknown) => {
      written.set(key, value);
    },
  };

  await writeGitHubActivitySnapshot(store, [SITE_REPOSITORY], SNAPSHOT_TIME);

  assert.deepEqual(written.get('recent-github-activity'), {
    repositories: [SITE_REPOSITORY],
    updatedAt: SNAPSHOT_TIME,
  });
  assert.deepEqual(await readGitHubActivitySnapshot(store), STORED);
});

test('snapshot reader returns null when no snapshot is stored', async () => {
  assert.equal(await readGitHubActivitySnapshot(fakeStore()), null);
});

test('sync keeps the last valid snapshot when GitHub refresh fails', async () => {
  const result = await syncGitHubActivitySnapshot({
    store: fakeStore({ 'recent-github-activity': STORED }),
    getToken: async () => 'test-token',
    offlineMode: false,
    fetchRepositories: failingFetch,
  });

  assert.deepEqual(result, { status: 'stale', updatedAt: SNAPSHOT_TIME });
});

test('sync rethrows refresh failures when no previous snapshot exists', async () => {
  await assert.rejects(
    () =>
      syncGitHubActivitySnapshot({
        store: fakeStore(),
        getToken: async () => 'test-token',
        offlineMode: false,
        fetchRepositories: failingFetch,
      }),
    /GitHub unavailable/
  );
});

test('sync keeps the last valid snapshot when the upstream feed is invalid', async () => {
  const result = await syncGitHubActivitySnapshot({
    store: fakeStore({ 'recent-github-activity': STORED }),
    getToken: async () => 'test-token',
    offlineMode: false,
    fetchRepositories: async () => [],
  });

  assert.deepEqual(result, { status: 'stale', updatedAt: SNAPSHOT_TIME });
});
