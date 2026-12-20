import { verifyAgentDiscovery } from '../agent-discovery/check';
import { listFiles, readDist, routeToHtmlPath } from './dist';

export interface RouteEntry {
  path: string;
}

const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]+/,
  /GITHUB_TOKEN/,
  /CLOUDFLARE_API_TOKEN/,
  /Bearer /,
];

const REQUIRED_ARTIFACTS = [
  'sitemap.xml',
  'robots.txt',
  '_headers',
  'auth.md',
  '.well-known/api-catalog',
  '.well-known/oauth-authorization-server',
  '.well-known/oauth-protected-resource',
  '.well-known/jwks.json',
  '.well-known/mcp/server-card.json',
  '.well-known/agent-skills/index.json',
  '.well-known/agent-skills/portfolio-webmcp/SKILL.md',
];

export async function assertExists(relativePath: string): Promise<void> {
  try {
    await readDist(relativePath);
  } catch {
    throw new Error(`Missing dist/${relativePath}`);
  }
}

export async function assertAllRoutesExist(
  routes: RouteEntry[]
): Promise<void> {
  await Promise.all(
    routes.map((route) => assertExists(routeToHtmlPath(route.path)))
  );
}

export async function assertRequiredArtifacts(): Promise<void> {
  await Promise.all(
    REQUIRED_ARTIFACTS.map((artifact) => assertExists(artifact))
  );
  await verifyAgentDiscovery({ local: true });
}

function titleOf(html: string, routePath: string): string {
  const match = html.match(/<title>([^<]+)<\/title>/);
  if (!match?.[1]) throw new Error(`No <title> in ${routePath}`);
  return match[1];
}

export async function assertRouteTitles(routes: RouteEntry[]): Promise<void> {
  const pages = await Promise.all(
    routes.map((route) => readDist(routeToHtmlPath(route.path)))
  );
  const titles = new Set<string>();
  for (const [index, html] of pages.entries()) {
    const title = titleOf(html, routes[index]?.path ?? '');
    if (titles.has(title))
      throw new Error(`Duplicate <title> across routes: ${title}`);
    titles.add(title);
  }
}

export async function assertNoSecretPatterns(): Promise<void> {
  const files = await listFiles();
  await Promise.all(
    files.map(async (file) => {
      const content = await readDist(file);
      for (const pattern of SECRET_PATTERNS) {
        if (pattern.test(content)) {
          throw new Error(`Secret pattern ${pattern} found in dist/${file}`);
        }
      }
    })
  );
}

export async function assertProjectsCarousel(): Promise<void> {
  const html = await readDist('projects/index.html');
  if (!html.includes('carousel-container'))
    throw new Error('Projects page missing carousel markup');
}
