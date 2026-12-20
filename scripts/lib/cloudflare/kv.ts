import Cloudflare, { NotFoundError } from 'cloudflare';
import { errorMessage } from '../errors';
import {
  getCloudflareConfig,
  missingCloudflareSettings,
  type CloudflareConfig,
  type EnvLike,
} from './config';

export interface KvStore {
  getJson<T>(key: string): Promise<T | null>;
  putJson(key: string, value: unknown): Promise<void>;
}

export interface KvStoreOptions extends CloudflareConfig {
  fetch?: typeof fetch;
}

/** Every stored value is JSON text encoded as base64, so the stored bytes stay plain ASCII. */
export function encodeKvValue(value: unknown): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64');
}

export function decodeKvValue(encoded: string): unknown {
  try {
    return JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
  } catch {
    throw new Error('Cloudflare KV value is not base64-encoded JSON');
  }
}

async function resolveNamespaceId(
  client: Cloudflare,
  accountId: string,
  title: string
): Promise<string> {
  const ids: string[] = [];
  for await (const namespace of client.kv.namespaces.list({
    account_id: accountId,
  })) {
    if (namespace.title === title) ids.push(namespace.id);
  }
  if (ids.length === 0)
    throw new Error(`Cloudflare KV namespace not found: ${title}`);
  if (ids.length > 1)
    throw new Error(`Cloudflare KV namespace title is not unique: ${title}`);
  const [namespaceId] = ids;
  if (!namespaceId)
    throw new Error(`Cloudflare KV namespace has no ID: ${title}`);
  return namespaceId;
}

/** A missing key reads as null; every other failure is re-thrown with the KV prefix. */
async function readValueText(
  client: Cloudflare,
  target: { accountId: string; namespaceId: string; key: string }
): Promise<string | null> {
  try {
    const response = await client.kv.namespaces.values.get(target.key, {
      account_id: target.accountId,
      namespace_id: target.namespaceId,
    });
    return await response.text();
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

async function withKvErrors<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Cloudflare KV'))
      throw error;
    throw new Error(`Cloudflare KV request failed: ${errorMessage(error)}`, {
      cause: error,
    });
  }
}

function assertConfig(options: KvStoreOptions): void {
  const missing = missingCloudflareSettings(options);
  if (missing.length > 0) {
    throw new Error(
      `Cloudflare KV configuration is incomplete. Missing ${missing.join(', ')}`
    );
  }
}

/** Workers KV over the official Cloudflare SDK; the namespace is resolved by its title. */
export function createKvStore(options: KvStoreOptions): KvStore {
  assertConfig(options);
  const client = new Cloudflare({
    apiToken: options.apiToken,
    fetch: options.fetch,
  });
  const { accountId, namespaceTitle } = options;
  const resolve = () => resolveNamespaceId(client, accountId, namespaceTitle);

  return {
    getJson: <T>(key: string) =>
      withKvErrors(async () => {
        const text = await readValueText(client, {
          accountId,
          namespaceId: await resolve(),
          key,
        });
        return text === null ? null : (decodeKvValue(text) as T);
      }),
    putJson: (key, value) =>
      withKvErrors(async () => {
        await client.kv.namespaces.values.update(key, {
          account_id: accountId,
          namespace_id: await resolve(),
          value: encodeKvValue(value),
        });
      }),
  };
}

export function createKvStoreFromEnv(
  env: EnvLike = process.env,
  fetchImpl?: typeof fetch
): KvStore {
  const { apiToken, accountId, namespaceTitle } = getCloudflareConfig(env);
  return createKvStore({
    apiToken,
    accountId,
    namespaceTitle,
    fetch: fetchImpl,
  });
}
