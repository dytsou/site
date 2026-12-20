import type { Project } from '../../../src/types/projects';

/** The generated module: one typed array of projects, with object keys unquoted to match the hand-written style. */
export function renderProjectsModule(projects: Project[]): string {
  const contents = JSON.stringify(projects, null, 2).replace(
    /"([^"]+)":/g,
    '$1:'
  );
  return `import type { Project } from '../../types/projects';

export const PROJECTS_CONTENTS: Project[] = ${contents} as Project[];
`;
}
