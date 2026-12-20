import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadGitHubActivitySnapshot } from '../../../scripts/load/github/snapshot';
import { fakeStore } from './fixtures';

const CONFIGURED = {
  CLOUDFLARE_API_TOKEN: 'test-token',
  CLOUDFLARE_ACCOUNT_ID: 'account-id',
};

test('required loader rejects missing Cloudflare configuration', async () => {
  await assert.rejects(
    () =>
      loadGitHubActivitySnapshot({
        env: { GITHUB_ACTIVITY_SNAPSHOT_REQUIRED: '1' },
      }),
    /snapshot is required, but Cloudflare KV configuration is incomplete/
  );
});

test('required loader rejects when the stored snapshot is missing', async () => {
  await assert.rejects(
    () =>
      loadGitHubActivitySnapshot({
        env: { ...CONFIGURED, GITHUB_ACTIVITY_SNAPSHOT_REQUIRED: '1' },
        createStore: () => fakeStore(),
      }),
    /snapshot is required, but no successful snapshot exists/
  );
});

test('optional loader keeps checked-in data without Cloudflare configuration', async () => {
  let storeCreated = false;

  await loadGitHubActivitySnapshot({
    env: {},
    createStore: () => {
      storeCreated = true;
      return fakeStore();
    },
  });

  assert.equal(storeCreated, false);
});

test('optional loader keeps checked-in data when the stored snapshot is missing', async () => {
  let snapshotRead = false;

  await loadGitHubActivitySnapshot({
    env: CONFIGURED,
    createStore: () => fakeStore(),
    readSnapshot: async () => {
      snapshotRead = true;
      return null;
    },
  });

  assert.equal(snapshotRead, true);
});
