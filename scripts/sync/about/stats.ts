import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { githubRequest } from '../../lib/github/request';
import { withGithubSync, type SyncContext } from '../../lib/github/sync';
import { runAsScript } from '../../lib/run';

const USERNAME = 'dytsou';
const outputPath = path.join(
  process.cwd(),
  'src/components/about/AboutStats.generated.ts'
);

export function renderAboutStats(publicRepos: number): string {
  const value = Number.isFinite(publicRepos)
    ? String(publicRepos)
    : 'undefined';
  return `export const FALLBACK_PUBLIC_REPOS: number | undefined = ${value};
`;
}

async function generate({ token, offlineMode }: SyncContext): Promise<void> {
  const user = await githubRequest(
    `https://api.github.com/users/${USERNAME}`,
    { token, offlineMode },
    (client) => client.rest.users.getByUsername({ username: USERNAME })
  );
  await writeFile(outputPath, renderAboutStats(user.public_repos));
}

await runAsScript(import.meta.url, () => withGithubSync(outputPath, generate));
