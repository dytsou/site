import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { runAsScript } from '../../lib/run';
import {
  assertAllRoutesExist,
  assertNoSecretPatterns,
  assertProjectsCarousel,
  assertRequiredArtifacts,
  assertRouteTitles,
  type RouteEntry,
} from './artifacts';
import { verifyHeatmapBuild } from './heatmap';

export { verifyHeatmapBuild } from './heatmap';

const routesPath = path.join(process.cwd(), 'src/data/site-routes.json');

export async function verifyBuild(): Promise<void> {
  const routes = JSON.parse(await readFile(routesPath, 'utf8')) as RouteEntry[];

  await assertAllRoutesExist(routes);
  await assertRequiredArtifacts();
  await assertRouteTitles(routes);
  await assertProjectsCarousel();
  await assertNoSecretPatterns();
  await verifyHeatmapBuild({ routes });

  console.log('✓ verify-build passed');
}

await runAsScript(import.meta.url, verifyBuild);
