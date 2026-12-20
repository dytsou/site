import path from 'node:path';
import process from 'node:process';
import { readDotEnv } from '../env';
import { createGitHubClient, type GitHubClient } from './client';
import { OFFLINE_ERROR, namedError } from './errors';
import { throwGithubHttpError, type GithubAccess } from './request';

// shortcut: pagination stops after 10 pages (1000 repositories), upgrade if the owner has more.
const MAX_PAGES = 10;
const PER_PAGE = 100;

export interface GithubConfig {
  getToken: () => Promise<string | undefined>;
  offlineMode: boolean;
}

export interface OwnedRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count?: number;
  language: string | null;
  fork: boolean;
  private: boolean;
  owner: { login: string } | null;
  topics?: string[];
}

function isOfflineEnv(env: NodeJS.ProcessEnv): boolean {
  return env.NO_GITHUB_API === '1' || env.NO_GITHUB_API === 'true';
}

/** Token from the environment, or from `.env` outside CI; offline mode skips the GitHub API entirely. */
export function resolveGithubConfig(): GithubConfig {
  return {
    getToken: async () => {
      if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
      if (process.env.CI === 'true') return undefined;
      const env = await readDotEnv(path.join(process.cwd(), '.env'));
      return env.GITHUB_TOKEN;
    },
    offlineMode: isOfflineEnv(process.env),
  };
}

async function collectPublicRepos(
  client: GitHubClient,
  username: string
): Promise<OwnedRepo[]> {
  const url = `https://api.github.com/users/${username}/repos`;
  const collected: OwnedRepo[] = [];
  let pages = 0;
  try {
    for await (const response of client.paginate.iterator(
      client.rest.repos.listForUser,
      {
        username,
        sort: 'pushed',
        per_page: PER_PAGE,
      }
    )) {
      collected.push(...(response.data as OwnedRepo[]));
      pages += 1;
      if (pages >= MAX_PAGES) break;
    }
  } catch (error) {
    throwGithubHttpError(error, url);
  }
  return collected;
}

/** Public, non-fork repositories owned by `username`, most recently pushed first. */
export async function fetchOwnedPublicRepos(
  username: string,
  { token, offlineMode }: GithubAccess
): Promise<OwnedRepo[]> {
  if (offlineMode) {
    throw namedError(
      OFFLINE_ERROR,
      `Offline mode: skipping GitHub API for https://api.github.com/users/${username}/repos`
    );
  }
  const repos = await collectPublicRepos(createGitHubClient(token), username);
  return repos.filter(
    (repo) => repo.owner?.login === username && !repo.fork && !repo.private
  );
}
