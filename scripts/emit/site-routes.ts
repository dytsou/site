import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { assert } from '../lib/verify';
import { runAsScript } from '../lib/run';

const routesPath = path.join(process.cwd(), 'src/data/site-routes.json');

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

/** Rejects a route that would break the sitemap or the route manifest. */
function assertRoute(route: unknown, index: number): void {
  const label = `site-routes[${index}]`;
  assert(route && typeof route === 'object', `${label} must be an object`);
  const {
    path: routePath,
    changefreq,
    priority,
  } = route as Record<string, unknown>;

  assert(
    isNonEmptyString(routePath) && routePath.startsWith('/'),
    `${label}.path must start with /`
  );
  assert(isNonEmptyString(changefreq), `${label}.changefreq must be a string`);
  assert(isNonEmptyString(priority), `${label}.priority must be a string`);
}

export async function emitSiteRoutes(): Promise<void> {
  const routes: unknown = JSON.parse(await readFile(routesPath, 'utf8'));
  assert(
    Array.isArray(routes) && routes.length > 0,
    'site-routes.json must be a non-empty array'
  );
  routes.forEach((route, index) => assertRoute(route, index));
  await writeFile(routesPath, `${JSON.stringify(routes, null, 2)}\n`);
}

await runAsScript(import.meta.url, emitSiteRoutes);
