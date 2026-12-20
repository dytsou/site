import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL, skillsDir } from './constants';

export interface SkillEntry {
  name: string;
  type: 'skill-md';
  description: string;
  url: string;
  digest: string;
}

function sha256Digest(content: string): string {
  return `sha256:${createHash('sha256').update(content).digest('hex')}`;
}

/** The first prose paragraph, without its heading, or a generic label when there is none. */
function summarize(content: string, name: string): string {
  const firstParagraph = content
    .split('\n\n')
    .find((block) => block.trim() && !block.startsWith('#'));
  return (
    firstParagraph?.replace(/^#+\s.*\n?/m, '').trim() || `Agent skill: ${name}`
  );
}

async function readSkill(name: string): Promise<string> {
  const skillPath = path.join(skillsDir, name, 'SKILL.md');
  try {
    return await readFile(skillPath, 'utf8');
  } catch {
    throw new Error(`Missing skill file: ${skillPath}`);
  }
}

export async function collectSkills(): Promise<SkillEntry[]> {
  const entries = await readdir(skillsDir, { withFileTypes: true });
  const skills = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry): Promise<SkillEntry> => {
        const content = await readSkill(entry.name);
        return {
          name: entry.name,
          type: 'skill-md',
          description: summarize(content, entry.name),
          url: `${SITE_URL}/.well-known/agent-skills/${entry.name}/SKILL.md`,
          digest: sha256Digest(content),
        };
      })
  );
  return skills.toSorted((a, b) => a.name.localeCompare(b.name));
}
