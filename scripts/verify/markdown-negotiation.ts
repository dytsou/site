import process from 'node:process';
import { firstSuccessful } from '../lib/fallback';
import { runAsScript } from '../lib/run';

function siteUrlCandidates(): string[] {
  return [
    process.env.SITE_URL,
    process.env.FRONT_DOOR_URL,
    process.env.PAGES_URL,
    'https://dy.tsou.me/',
    'https://dy-tsou-me.pages.dev/',
  ].filter((url): url is string => Boolean(url));
}

async function verifyMarkdownNegotiation(siteUrl: string): Promise<void> {
  const res = await fetch(siteUrl, { headers: { Accept: 'text/markdown' } });
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('text/markdown')) {
    throw new Error(`Expected Content-Type text/markdown for ${siteUrl}`);
  }
  const body = await res.text();
  if (!body.trim())
    throw new Error(`Markdown response body was empty for ${siteUrl}`);
  console.log(`✓ markdown negotiation OK (${siteUrl})`);
}

async function main(): Promise<void> {
  await firstSuccessful(
    siteUrlCandidates(),
    verifyMarkdownNegotiation,
    'No site URLs configured for markdown verification'
  );
}

await runAsScript(import.meta.url, main);
