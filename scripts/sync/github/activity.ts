import { createKvStoreFromEnv } from '../../lib/cloudflare/kv';
import { resolveGithubConfig } from '../../lib/github/api';
import { syncGitHubActivitySnapshot } from '../../lib/github/refresh';
import { runAsScript } from '../../lib/run';

export async function syncActivity(): Promise<void> {
  const { getToken, offlineMode } = resolveGithubConfig();
  const result = await syncGitHubActivitySnapshot({
    store: createKvStoreFromEnv(),
    getToken,
    offlineMode,
  });
  console.log(
    result.status === 'updated'
      ? `Stored GitHub activity snapshot from ${result.updatedAt}`
      : `Kept last successful GitHub activity snapshot from ${result.updatedAt}`
  );
}

await runAsScript(import.meta.url, syncActivity);
