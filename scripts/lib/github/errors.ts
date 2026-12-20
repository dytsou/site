/** Error names are the contract with the sync fallback: they decide whether a stale snapshot is kept. */
export const RATE_LIMIT_ERROR = 'GitHubRateLimitError';
export const OFFLINE_ERROR = 'GitHubOfflineMode';
export const TOP_LANGS_ERROR = 'TopLangsUnavailableError';

const RETRIABLE_NAMES = new Set([
  RATE_LIMIT_ERROR,
  OFFLINE_ERROR,
  TOP_LANGS_ERROR,
]);

export function namedError(name: string, message: string): Error {
  const error = new Error(message);
  error.name = name;
  return error;
}

interface HttpLikeError {
  status: number;
  response?: { headers?: Record<string, string | number | undefined> };
}

export function isHttpLikeError(error: unknown): error is HttpLikeError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

/** A 403 with an exhausted quota, or a 429, is a rate limit; the reset time is reported when known. */
export function rateLimitError(
  error: HttpLikeError,
  url: string
): Error | null {
  const headers = error.response?.headers ?? {};
  const exhausted = String(headers['x-ratelimit-remaining']) === '0';
  if (!(error.status === 429 || (error.status === 403 && exhausted)))
    return null;
  const reset = Number(headers['x-ratelimit-reset']);
  const resetAt = reset ? new Date(reset * 1000).toISOString() : null;
  const suffix = resetAt ? ` (rate limit resets at ${resetAt})` : '';
  return namedError(
    RATE_LIMIT_ERROR,
    `GitHub API rate-limited for ${url}${suffix}`
  );
}

export function isRetriableGithubError(
  error: unknown,
  hasToken: boolean
): boolean {
  const name = error instanceof Error ? error.name : '';
  return RETRIABLE_NAMES.has(name) || !hasToken;
}
