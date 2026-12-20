export const GITHUB_ACTIVITY_USERNAME = 'dytsou';
export const MAX_GITHUB_ACTIVITY_REPOSITORIES = 6;

export interface ActivityRepo {
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
}

type RepoRecord = Record<string, unknown>;

function asRecord(value: unknown): RepoRecord {
  return typeof value === 'object' && value !== null
    ? (value as RepoRecord)
    : {};
}

function isOwnedPublicRepository(repo: RepoRecord): boolean {
  const owner = asRecord(repo.owner);
  return (
    typeof owner.login === 'string' &&
    owner.login.toLowerCase() === GITHUB_ACTIVITY_USERNAME &&
    repo.fork !== true &&
    repo.private !== true
  );
}

function pickRepoFields(repo: RepoRecord): ActivityRepo {
  return {
    name: typeof repo.name === 'string' ? repo.name : '',
    description: typeof repo.description === 'string' ? repo.description : '',
    html_url: typeof repo.html_url === 'string' ? repo.html_url : '',
    stargazers_count: Number(repo.stargazers_count) || 0,
    language: typeof repo.language === 'string' ? repo.language : null,
  };
}

/** Owned, public, non-fork repositories, trimmed to the card fields and the display limit. */
export function selectGitHubActivityRepositories(
  repositories: unknown
): ActivityRepo[] {
  if (!Array.isArray(repositories)) {
    throw new TypeError('GitHub activity source must be an array');
  }
  return repositories
    .map(asRecord)
    .filter(isOwnedPublicRepository)
    .slice(0, MAX_GITHUB_ACTIVITY_REPOSITORIES)
    .map(pickRepoFields);
}

function hasValidText(record: RepoRecord): boolean {
  const { name, description, html_url } = record;
  return (
    typeof name === 'string' &&
    name.trim() !== '' &&
    typeof description === 'string' &&
    typeof html_url === 'string' &&
    html_url.startsWith(`https://github.com/${GITHUB_ACTIVITY_USERNAME}/`)
  );
}

function hasValidCounts(record: RepoRecord): boolean {
  const { stargazers_count, language } = record;
  return (
    Number.isInteger(stargazers_count) &&
    (stargazers_count as number) >= 0 &&
    (language === null || typeof language === 'string')
  );
}

function hasValidRepoFields(record: RepoRecord): boolean {
  return hasValidText(record) && hasValidCounts(record);
}

function assertRepoShape(repo: unknown): asserts repo is ActivityRepo {
  if (
    typeof repo !== 'object' ||
    repo === null ||
    !hasValidRepoFields(asRecord(repo))
  ) {
    throw new Error(
      'GitHub activity snapshot contains invalid repository data'
    );
  }
}

/** Snapshot limits and shape: 1 to 6 repositories, each with the fields the card renders. */
export function validateGitHubActivitySnapshot(
  repositories: unknown
): ActivityRepo[] {
  if (!Array.isArray(repositories)) {
    throw new TypeError('GitHub activity snapshot must be an array');
  }
  if (repositories.length === 0) {
    throw new Error(
      'GitHub activity snapshot must contain at least one repository'
    );
  }
  if (repositories.length > MAX_GITHUB_ACTIVITY_REPOSITORIES) {
    throw new Error(
      `GitHub activity snapshot cannot contain more than ${MAX_GITHUB_ACTIVITY_REPOSITORIES} repositories`
    );
  }
  for (const repo of repositories) {
    if (typeof repo !== 'object' || repo === null) {
      throw new Error(
        'GitHub activity snapshot contains an invalid repository'
      );
    }
    assertRepoShape(repo);
  }
  return repositories as ActivityRepo[];
}
