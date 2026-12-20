import type { Project, ProjectSource } from '../../../src/types/projects';
import { githubRequest, type GithubAccess } from '../../lib/github/request';
import { parseRepoUrl } from './source';

type LanguageMap = Record<string, number>;

export function uniquePreservingOrder(
  items: (string | null | undefined)[]
): string[] {
  return [...new Set(items.filter((item): item is string => Boolean(item)))];
}

function toTitleCase(repoName: string): string {
  return repoName
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function rankLanguages(languages: LanguageMap): string[] {
  return Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .map(([language]) => language);
}

function buildTechnologies(
  source: ProjectSource,
  repo: { language: string | null },
  languages: LanguageMap
): string[] {
  if (source.technologies?.length)
    return uniquePreservingOrder(source.technologies);
  return uniquePreservingOrder([
    repo.language,
    ...rankLanguages(languages).slice(0, 4),
  ]);
}

function buildTags(
  source: ProjectSource,
  repo: { topics?: string[] }
): string[] {
  if (source.tags?.length) return uniquePreservingOrder(source.tags);
  return uniquePreservingOrder(repo.topics ?? []);
}

function buildDescription(
  source: ProjectSource,
  repo: { name: string; description: string | null }
): string {
  return (
    source.description?.trim() ||
    repo.description?.trim() ||
    `View ${repo.name} on GitHub.`
  );
}

/** Offline mode uses only what the source file declares, so the module can still be regenerated. */
export function buildProjectOffline(source: ProjectSource): Project {
  const { owner, repo } = parseRepoUrl(source.url);
  return {
    id: `${owner}/${repo}`,
    title: source.title?.trim() || toTitleCase(repo),
    description: source.description?.trim() ?? '',
    technologies: uniquePreservingOrder(source.technologies ?? []),
    tags: uniquePreservingOrder(source.tags ?? []),
    github_url: source.url,
    featured: source.featured ?? false,
  };
}

async function fetchRepositoryData(
  owner: string,
  repo: string,
  access: GithubAccess
) {
  return Promise.all([
    githubRequest(
      `https://api.github.com/repos/${owner}/${repo}`,
      access,
      (client) => client.rest.repos.get({ owner, repo })
    ),
    githubRequest<LanguageMap>(
      `https://api.github.com/repos/${owner}/${repo}/languages`,
      access,
      (client) => client.rest.repos.listLanguages({ owner, repo })
    ),
  ]);
}

export async function buildProject(
  source: ProjectSource,
  access: GithubAccess
): Promise<Project> {
  if (access.offlineMode) return buildProjectOffline(source);

  const { owner, repo } = parseRepoUrl(source.url);
  const [repoData, languages] = await fetchRepositoryData(owner, repo, access);
  return {
    id: `${owner}/${repo}`,
    title: source.title?.trim() || toTitleCase(repoData.name),
    description: buildDescription(source, repoData),
    technologies: buildTechnologies(source, repoData, languages),
    tags: buildTags(source, repoData),
    github_url: repoData.html_url,
    featured: source.featured ?? false,
  };
}
