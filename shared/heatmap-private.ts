export const PRIVATE_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  'Cache-Control': 'no-store',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
});

export function isPrivateHeatmapPath(path: string): boolean {
  let decoded = path;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    /* Invalid encodings cannot identify an asset. */
  }
  return (
    decoded === '/insights' ||
    decoded.startsWith('/insights/') ||
    decoded === '/api/insights' ||
    decoded.startsWith('/api/insights/')
  );
}

export function privateResponse(
  response: Response,
  request: Request
): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(PRIVATE_HEADERS))
    headers.set(name, value);
  return new Response(request.method === 'HEAD' ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
