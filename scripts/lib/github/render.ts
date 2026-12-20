import { validateGitHubActivitySnapshot } from './activity';

/** The generated module: one typed array of the validated snapshot, nothing else. */
export function renderGitHubActivityTypeScript(repositories: unknown): string {
  validateGitHubActivitySnapshot(repositories);
  const body = JSON.stringify(repositories, null, 2);
  return `export type GitHubActivityRepo = {
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
};

export const GITHUB_ACTIVITY_REPOS: GitHubActivityRepo[] = ${body};
`;
}
