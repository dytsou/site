import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCloudflareConfig } from '../../../scripts/lib/cloudflare/config';
import {
  createKvStore,
  decodeKvValue,
  encodeKvValue,
} from '../../../scripts/lib/cloudflare/kv';
import { createMemoryKvFetch, SITE_REPOSITORY } from './fixtures';

const CREDENTIALS = {
  apiToken: 'test-token',
  accountId: 'account-id',
  namespaceTitle: 'site-recent-github-activity',
};

test('values are stored as base64-encoded JSON and decode back to the same document', () => {
  const document = {
    repositories: [SITE_REPOSITORY],
    updatedAt: '2026-09-18T00:00:00.000Z',
  };
  const encoded = encodeKvValue(document);

  assert.equal(
    Buffer.from(encoded, 'base64').toString('utf8'),
    JSON.stringify(document)
  );
  assert.deepEqual(decodeKvValue(encoded), document);
});

test('decoding rejects values that are not base64-encoded JSON', () => {
  assert.throws(
    () => decodeKvValue(Buffer.from('not json').toString('base64')),
    /not base64-encoded JSON/
  );
});

test('KV store resolves the namespace by title and round-trips JSON through the REST API', async () => {
  const values = new Map<string, string>();
  const store = createKvStore({
    ...CREDENTIALS,
    fetch: createMemoryKvFetch(values),
  });

  await store.putJson('recent-github-activity', {
    repositories: [SITE_REPOSITORY],
  });

  assert.equal(
    Buffer.from(values.get('recent-github-activity') ?? '', 'base64').toString(
      'utf8'
    ),
    JSON.stringify({ repositories: [SITE_REPOSITORY] })
  );
  assert.deepEqual(await store.getJson('recent-github-activity'), {
    repositories: [SITE_REPOSITORY],
  });
});

test('KV store reads a missing key as null rather than an error', async () => {
  const store = createKvStore({
    ...CREDENTIALS,
    fetch: createMemoryKvFetch(new Map()),
  });

  assert.equal(await store.getJson('missing-key'), null);
});

test('KV store sends the API token as a bearer credential', async () => {
  const seen: string[] = [];
  const inner = createMemoryKvFetch(new Map());
  const recording = (async (
    input: string | URL | Request,
    init?: RequestInit
  ) => {
    seen.push(new Request(input, init).headers.get('Authorization') ?? '');
    return inner(input, init);
  }) as typeof fetch;
  const store = createKvStore({ ...CREDENTIALS, fetch: recording });

  await store.getJson('missing-key');

  assert.ok(seen.length > 0);
  assert.ok(seen.every((header) => header === 'Bearer test-token'));
});

test('reports missing Cloudflare configuration without exposing values', () => {
  const config = getCloudflareConfig({
    CLOUDFLARE_API_TOKEN: '',
    CLOUDFLARE_ACCOUNT_ID: '',
  });

  assert.deepEqual(config.missing, [
    'CLOUDFLARE_API_TOKEN',
    'CLOUDFLARE_ACCOUNT_ID',
  ]);
  assert.equal(config.namespaceTitle, 'site-recent-github-activity');
});
