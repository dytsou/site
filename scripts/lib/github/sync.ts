import path from 'node:path';
import process from 'node:process';
import { errorMessage } from '../errors';
import { fileExists } from '../env';
import { resolveGithubConfig } from './api';
import { isRetriableGithubError } from './errors';

export interface SyncContext {
  token: string | undefined;
  offlineMode: boolean;
}

interface SyncOptions {
  onFallback?: () => Promise<void>;
}

/**
 * Generates a file from GitHub data. When GitHub is unavailable for a retriable reason and
 * a previous output exists, the previous output is kept and the fallback runs.
 */
export async function withGithubSync(
  outputPath: string,
  generate: (context: SyncContext) => Promise<void>,
  { onFallback }: SyncOptions = {}
): Promise<void> {
  const { getToken, offlineMode } = resolveGithubConfig();
  const token = await getToken();
  const relativeOutput = path.relative(process.cwd(), outputPath);
  try {
    await generate({ token, offlineMode });
    console.log(`Generated ${relativeOutput}`);
  } catch (error) {
    const hasOutput = await fileExists(outputPath);
    if (!hasOutput || !isRetriableGithubError(error, Boolean(token)))
      throw error;
    if (onFallback) await onFallback();
    console.warn(
      `Warning: ${errorMessage(error)}. Using existing ${relativeOutput}`
    );
  }
}
