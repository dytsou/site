import { Octokit } from '@octokit/rest';
import { retry } from '@octokit/plugin-retry';
import { throttling } from '@octokit/plugin-throttling';

const GitHubOctokit = Octokit.plugin(throttling, retry);

export type GitHubClient = InstanceType<typeof GitHubOctokit>;

/**
 * Octokit with retry for transient server errors. Rate limits are never waited out:
 * the callers prefer a fast, labelled failure and a retained snapshot.
 */
export function createGitHubClient(token: string | undefined): GitHubClient {
  return new GitHubOctokit({
    auth: token,
    throttle: {
      onRateLimit: () => false,
      onSecondaryRateLimit: () => false,
    },
  });
}
