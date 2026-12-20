import type { KvStore } from '../../../scripts/lib/cloudflare/kv';
import { DEFAULT_KV_NAMESPACE_TITLE } from '../../../scripts/lib/cloudflare/config';

export const SNAPSHOT_TIME = '2026-09-18T00:00:00.000Z';

export interface SourceRepository {
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  owner: { login: string };
  fork: boolean;
  private: boolean;
}

export function sourceRepository(
  name: string,
  overrides: Partial<SourceRepository> = {}
): SourceRepository {
  return {
    name,
    description: `${name} description`,
    html_url: `https://github.com/dytsou/${name}`,
    stargazers_count: 1,
    language: 'TypeScript',
    owner: { login: 'dytsou' },
    fork: false,
    private: false,
    ...overrides,
  };
}

export const SITE_REPOSITORY = {
  name: 'site',
  description: 'Personal site',
  html_url: 'https://github.com/dytsou/site',
  stargazers_count: 0,
  language: 'TypeScript',
};

/** A store backed by a plain object; keys absent from `values` read as null. */
export function fakeStore(values: Record<string, unknown> = {}): KvStore {
  return {
    getJson: async <T>(key: string) =>
      key in values ? (values[key] as T) : null,
    putJson: async () => undefined,
  };
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

/** The SDK pages until a page comes back empty, so only page one carries the namespace. */
function namespacePage(page: number): Response {
  return json({
    success: true,
    errors: [],
    messages: [],
    result:
      page === 1
        ? [{ id: 'namespace-id', title: DEFAULT_KV_NAMESPACE_TITLE }]
        : [],
    result_info: { count: 1, page: 1, per_page: 20, total_count: 1 },
  });
}

/** The SDK sends string values as multipart form data; the API stores the `value` part. */
async function storedValue(request: Request): Promise<string> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.startsWith('multipart/form-data')) {
    return String((await request.formData()).get('value'));
  }
  return request.text();
}

/**
 * An in-memory Workers KV REST API: one namespace titled as the default, values kept as raw text.
 */
export function createMemoryKvFetch(values: Map<string, string>): typeof fetch {
  const memoryFetch = async (
    input: string | URL | Request,
    init?: RequestInit
  ): Promise<Response> => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.pathname.endsWith('/storage/kv/namespaces')) {
      return namespacePage(Number(url.searchParams.get('page') ?? '1'));
    }
    const key = decodeURIComponent(url.pathname.split('/values/')[1] ?? '');
    if (request.method === 'PUT') {
      values.set(key, await storedValue(request));
      return json({ success: true, errors: [], messages: [], result: null });
    }
    const stored = values.get(key);
    if (stored === undefined) {
      return json(
        {
          success: false,
          errors: [{ code: 10009, message: 'not found' }],
          messages: [],
          result: null,
        },
        404
      );
    }
    return new Response(stored, { status: 200 });
  };
  return memoryFetch as typeof fetch;
}
