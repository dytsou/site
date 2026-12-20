import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { formatTypeScript } from '../../lib/format';
import { withGithubSync, type SyncContext } from '../../lib/github/sync';
import { runAsScript } from '../../lib/run';
import { buildProject } from './build';
import { stripOrderIndexFromGenerated } from './fallback';
import { renderProjectsModule } from './render';
import { readProjectSources } from './source';

const repoRoot = process.cwd();
const sourcesPath = path.join(
  repoRoot,
  'src/components/contents/projects.sources.json'
);
const outputPath = path.join(
  repoRoot,
  'src/components/contents/Projects.generated.ts'
);

async function generate({ token, offlineMode }: SyncContext): Promise<void> {
  const sources = await readProjectSources(sourcesPath);
  const projects = await Promise.all(
    sources.map((source) => buildProject(source, { token, offlineMode }))
  );
  const formatted = await formatTypeScript(
    renderProjectsModule(projects),
    outputPath
  );
  await writeFile(outputPath, formatted);
}

await runAsScript(import.meta.url, () =>
  withGithubSync(outputPath, generate, {
    onFallback: () => stripOrderIndexFromGenerated(outputPath),
  })
);
