import { readFile } from 'node:fs/promises';
import type { ProjectSource } from '../../../src/types/projects';

export async function readProjectSources(
  sourcesPath: string
): Promise<ProjectSource[]> {
  const parsed: unknown = JSON.parse(await readFile(sourcesPath, 'utf8'));
  if (!Array.isArray(parsed)) {
    throw new TypeError('projects.sources.json must contain an array');
  }
  return parsed as ProjectSource[];
}

export function parseRepoUrl(url: string): { owner: string; repo: string } {
  const parsed = new URL(url);
  const [owner, name] = parsed.pathname.split('/').filter(Boolean);
  if (parsed.hostname !== 'github.com' || !owner || !name) {
    throw new Error(`Invalid GitHub repository URL: ${url}`);
  }
  return { owner, repo: name.replace(/\.git$/, '') };
}
