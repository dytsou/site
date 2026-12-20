import { createGitHubClient, type GitHubClient } from './client';
import {
  OFFLINE_ERROR,
  isHttpLikeError,
  namedError,
  rateLimitError,
} from './errors';

export interface GithubAccess {
  token: string | undefined;
  offlineMode: boolean;
}

/** Rethrows an HTTP failure with a named rate-limit error when GitHub reports one, else a labelled message. */
export function throwGithubHttpError(error: unknown, url: string): never {
  if (!isHttpLikeError(error)) throw error;
  const limited = rateLimitError(error, url);
  if (limited) throw limited;
  throw new Error(`GitHub API request failed (${error.status}) for ${url}`);
}

/** One GitHub REST call: offline mode short-circuits, HTTP failures become named, labelled errors. */
export async function githubRequest<T>(
  url: string,
  { token, offlineMode }: GithubAccess,
  call: (client: GitHubClient) => Promise<{ data: T }>
): Promise<T> {
  if (offlineMode) {
    throw namedError(
      OFFLINE_ERROR,
      `Offline mode: skipping GitHub API for ${url}`
    );
  }
  try {
    const response = await call(createGitHubClient(token));
    return response.data;
  } catch (error) {
    throwGithubHttpError(error, url);
  }
}
