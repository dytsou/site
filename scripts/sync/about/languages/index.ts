import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {
  namedError,
  OFFLINE_ERROR,
  TOP_LANGS_ERROR,
} from '../../../lib/github/errors';
import { withGithubSync, type SyncContext } from '../../../lib/github/sync';
import { runAsScript } from '../../../lib/run';
import { LANGUAGE_COLORS } from './colors';
import { fetchTopLangsSvg } from './source';
import { parseTopLanguages } from './svg';

const outputPath = path.join(
  process.cwd(),
  'src/components/about/language-grid/Languages.generated.ts'
);

export function renderLanguages(
  languages: { name: string; color: string }[]
): string {
  const contents = JSON.stringify(languages, null, 2).replace(
    /"([^"]+)":/g,
    '$1:'
  );
  return `export const FALLBACK_LANGUAGES: { name: string; color: string }[] = ${contents};
`;
}

async function generate({ offlineMode }: SyncContext): Promise<void> {
  if (offlineMode) {
    throw namedError(OFFLINE_ERROR, 'Offline mode: skipping top-langs fetch');
  }

  const { names, colors } = parseTopLanguages(await fetchTopLangsSvg());
  if (names.length === 0) {
    throw namedError(
      TOP_LANGS_ERROR,
      'top-langs SVG contained no language names'
    );
  }

  const languages = names.map((name) => ({
    name,
    color: colors.get(name) ?? LANGUAGE_COLORS[name] ?? 'var(--accent)',
  }));
  await writeFile(outputPath, renderLanguages(languages));
}

await runAsScript(import.meta.url, () => withGithubSync(outputPath, generate));
