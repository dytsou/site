export interface Route {
  pathPrefix: string;
  backend: string;
  stripPrefix: string;
}

export function matchesPrefix(pathname: string, prefix: string): boolean {
  if (prefix === '/') return true;
  if (pathname === prefix || pathname.startsWith(prefix)) return true;
  if (!prefix.endsWith('/') && pathname.startsWith(`${prefix}/`)) return true;
  if (prefix.endsWith('/') && pathname === prefix.slice(0, -1)) return true;
  return false;
}

function byLongestPrefix(manifest: readonly Route[]): Route[] {
  return [...manifest].sort(
    (a, b) => b.pathPrefix.length - a.pathPrefix.length
  );
}

/**
 * Longest matching pathPrefix wins; `/` is the fallback.
 */
export function matchRoute(
  pathname: string,
  manifest: readonly Route[]
): Route | undefined {
  return byLongestPrefix(manifest).find((route) =>
    matchesPrefix(pathname, route.pathPrefix)
  );
}

/**
 * Bare subpath mount without trailing slash (/cal) should redirect to the
 * manifest canonical prefix (/cal/) so clients never see two URLs.
 */
export function canonicalTrailingSlashRedirect(
  pathname: string,
  manifest: readonly Route[]
): string | null {
  for (const route of byLongestPrefix(manifest)) {
    const { pathPrefix } = route;
    if (pathPrefix === '/' || !pathPrefix.endsWith('/')) continue;
    const bare = pathPrefix.slice(0, -1);
    if (pathname === bare) return pathPrefix;
  }
  return null;
}

/**
 * Cloudflare edge-caches HTML whose Cache-Control carries `public` (even with
 * `max-age=0, must-revalidate`), keyed by exact URL. That makes trailing-slash
 * variants (/cal vs /cal/) independent cache entries and pins stale deploys.
 * Force the edge to never store page HTML so the front door always revalidates
 * against the backend. Hashed assets (css/js/png) keep their edge cache. The
 * browser's own Cache-Control is untouched — Cloudflare consumes and strips
 * Cloudflare-CDN-Cache-Control before the response reaches the client.
 */
export function isEdgeCacheableContent(contentType: string | null): boolean {
  return !(contentType ?? '').includes('text/html');
}

/**
 * Returns a response that Cloudflare's edge will not cache when it carries HTML.
 */
export function preventHtmlEdgeCache(response: Response): Response {
  if (isEdgeCacheableContent(response.headers.get('content-type'))) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function buildTarget(requestUrl: string, route: Route): string {
  const url = new URL(requestUrl);
  let pathname = url.pathname;
  const { stripPrefix } = route;
  if (stripPrefix && pathname.startsWith(stripPrefix)) {
    pathname = pathname.slice(stripPrefix.length) || '/';
  }
  const backend = route.backend.replace(/\/$/, '');
  return backend + pathname + url.search;
}
