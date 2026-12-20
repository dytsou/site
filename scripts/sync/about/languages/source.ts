import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { namedError, TOP_LANGS_ERROR } from '../../../lib/github/errors';

const DEFAULT_TOP_LANGS_URL =
  'https://github-readme-stats.tsou.me/api/top-langs/?username=dytsou&hide=jupyter%20notebook,cmake,tex&langs_count=8&size_weight=0.4&count_weight=0.6&hide_progress=true&theme=tokyonight';

const CONFIG_PATH = path.join(process.cwd(), 'src/config/githubLanguages.ts');

async function readTopLangsUrl(): Promise<string> {
  try {
    const raw = await readFile(CONFIG_PATH, 'utf8');
    const match = raw.match(/GITHUB_TOP_LANGS_URL\s*=\s*'([^']+)'/);
    return match?.[1] ?? DEFAULT_TOP_LANGS_URL;
  } catch {
    return DEFAULT_TOP_LANGS_URL;
  }
}

export async function fetchTopLangsSvg(): Promise<string> {
  const url = await readTopLangsUrl();
  const response = await fetch(url, {
    headers: { Accept: 'image/svg+xml,text/plain,*/*' },
  });
  if (!response.ok) {
    throw namedError(
      TOP_LANGS_ERROR,
      `top-langs fetch failed (${response.status}) for ${url}`
    );
  }
  return response.text();
}
