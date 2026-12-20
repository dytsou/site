import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { isPrivateHeatmapPath } from '../../../shared/heatmap-private';
import { distDir, listFiles } from './dist';
import { assertPrivateNoindex, assertPublicHtmlLinks } from './html';

const SECRET_NAMES = [
  'HEATMAP_READ_TOKEN',
  'HEATMAP_WEB_ANALYTICS_TOKEN',
  'HEATMAP_ACCESS_ISSUER',
  'HEATMAP_ACCESS_AUD',
  'HEATMAP_OWNER_EMAILS',
  'HEATMAP_ACCOUNT_ID',
];
const SCANNED_FILE = /\.(?:html|js|mjs|css|json|txt|md|xml)$/;
const PRIVATE_DISCOVERY_PATH = /(?:^|[/:])(?:api\/)?insights(?:[/?#"'\s<]|$)/i;

interface HeatmapBuildOptions {
  outputDir?: string;
  routes: { path: string }[];
  env?: NodeJS.ProcessEnv;
}

async function readPrivatePage(outputDir: string): Promise<string> {
  try {
    return await readFile(path.join(outputDir, 'insights/index.html'), 'utf8');
  } catch {
    throw new Error('Missing private heatmap artifact');
  }
}

async function verifyHeatmapArtifact(
  outputDir: string,
  file: string,
  secrets: string[]
): Promise<void> {
  if (!SCANNED_FILE.test(file) && !file.startsWith('.well-known/')) return;

  const content = await readFile(path.join(outputDir, file), 'utf8');
  if (secrets.some((value) => content.includes(value))) {
    throw new Error(`Secret configuration found in dist/${file}`);
  }
  if (file.endsWith('.html')) {
    if (!file.startsWith('insights/')) assertPublicHtmlLinks(content, file);
    return;
  }
  if (!file.startsWith('_astro/') && PRIVATE_DISCOVERY_PATH.test(content)) {
    throw new Error(`Private path advertised in public discovery: ${file}`);
  }
}

/** Private assets must be guarded at runtime; this check prevents accidental public discovery or secret bundling. */
export async function verifyHeatmapBuild({
  outputDir = distDir,
  routes,
  env = process.env,
}: HeatmapBuildOptions): Promise<void> {
  assertPrivateNoindex(await readPrivatePage(outputDir));
  if (routes.some((route) => isPrivateHeatmapPath(route.path))) {
    throw new Error('Private heatmap path in public route manifest');
  }

  const secretValues = SECRET_NAMES.map((name) => env[name]).filter(
    (value): value is string => typeof value === 'string' && value.length > 0
  );
  const secrets = [...SECRET_NAMES, ...secretValues];
  const files = await listFiles(outputDir);
  await Promise.all(
    files.map((file) => verifyHeatmapArtifact(outputDir, file, secrets))
  );
}
