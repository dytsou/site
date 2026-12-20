import process from 'node:process';

export const DEFAULT_KV_NAMESPACE_TITLE = 'site-recent-github-activity';

export type EnvLike = Record<string, string | undefined>;

export interface CloudflareConfig {
  apiToken: string;
  accountId: string;
  namespaceTitle: string;
}

const REQUIRED_SETTINGS = [
  ['apiToken', 'CLOUDFLARE_API_TOKEN'],
  ['accountId', 'CLOUDFLARE_ACCOUNT_ID'],
  ['namespaceTitle', 'GITHUB_ACTIVITY_KV_NAMESPACE'],
] as const;

/** Names of required settings that are empty; values are never reported. */
export function missingCloudflareSettings(config: CloudflareConfig): string[] {
  return REQUIRED_SETTINGS.filter(([key]) => !config[key]).map(
    ([, name]) => name
  );
}

export function getCloudflareConfig(
  env: EnvLike = process.env
): CloudflareConfig & { missing: string[] } {
  const config: CloudflareConfig = {
    apiToken: (env.CLOUDFLARE_API_TOKEN ?? '').trim(),
    accountId: (env.CLOUDFLARE_ACCOUNT_ID ?? '').trim(),
    namespaceTitle: (
      env.GITHUB_ACTIVITY_KV_NAMESPACE ?? DEFAULT_KV_NAMESPACE_TITLE
    ).trim(),
  };
  return { ...config, missing: missingCloudflareSettings(config) };
}
