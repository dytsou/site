import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { TestContext } from 'node:test';
import { verifyHeatmapBuild } from '../../../scripts/verify/build/index';

export const BUILD_ROUTES = [{ path: '/' }, { path: '/projects' }];
export const PRIVATE_HTML =
  '<meta name="robots" content="noindex, nofollow"><main>Private report</main>';

export interface VerifyOptions {
  routes?: { path: string }[];
  env?: NodeJS.ProcessEnv;
}

export interface BuildFixture {
  outputDir: string;
  put(file: string, content: string): Promise<void>;
  verify(options?: VerifyOptions): Promise<void>;
}

const PUBLIC_FILES: [string, string][] = [
  ['index.html', '<nav><a href="/projects/">Projects</a></nav>'],
  ['projects/index.html', '<a href="/">Home</a>'],
  ['sitemap.xml', '<loc>https://dy.tsou.me/projects/</loc>'],
  ['llms.txt', '[Projects](/projects/)'],
  ['.well-known/api-catalog', '{"apis":[]}'],
];

export async function createBuildFixture(
  t: TestContext
): Promise<BuildFixture> {
  const outputDir = await mkdtemp(path.join(tmpdir(), 'heatmap-build-'));
  t.after(() => rm(outputDir, { recursive: true, force: true }));

  const put = async (file: string, content: string): Promise<void> => {
    await mkdir(path.dirname(path.join(outputDir, file)), { recursive: true });
    await writeFile(path.join(outputDir, file), content);
  };
  await put('insights/index.html', PRIVATE_HTML);
  for (const [file, content] of PUBLIC_FILES) await put(file, content);

  return {
    outputDir,
    put,
    verify: (options = {}) =>
      verifyHeatmapBuild({ outputDir, routes: BUILD_ROUTES, ...options }),
  };
}
