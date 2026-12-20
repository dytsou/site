import { readFile, writeFile } from 'node:fs/promises';
import { fileExists } from '../../lib/env';

/** Drops order_index lines from the previous generated module when the fresh data cannot be fetched. */
export async function stripOrderIndexFromGenerated(
  outputPath: string
): Promise<void> {
  if (!(await fileExists(outputPath))) return;

  const existing = await readFile(outputPath, 'utf8');
  const next = existing
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('order_index:'))
    .join('\n');
  if (next !== existing) await writeFile(outputPath, next);
}
