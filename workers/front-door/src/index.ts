import {
  isPrivateHeatmapPath,
  privateResponse,
} from '../../../shared/heatmap-private';
import manifest from '../../../src/data/route-manifest.json' with { type: 'json' };
import { negotiateMarkdown, wantsMarkdown, isHtmlPagePath } from './markdown';
import {
  buildTarget,
  canonicalTrailingSlashRedirect,
  matchRoute,
  preventHtmlEdgeCache,
  type Route,
} from './routing';

export interface WorkerEnv {
  AI: Ai;
}

const FETCH_TIMEOUT_MS = 30_000;

async function fetchUpstream(
  request: Request,
  target: string
): Promise<Response> {
  const headers = new Headers(request.headers);
  headers.delete('host');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(new Request(target, request), {
      headers,
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function upstreamErrorStatus(status: number): 502 | 504 | null {
  if (status === 504) return 504;
  if (status >= 500) return 502;
  return null;
}

function transportErrorStatus(error: unknown): 502 | 504 {
  return error instanceof Error && error.name === 'AbortError' ? 504 : 502;
}

function upstreamFailureResponse(
  request: Request,
  status: 502 | 504
): Response {
  const message = status === 504 ? 'Gateway Timeout' : 'Bad Gateway';
  return new Response(request.method === 'HEAD' ? null : message, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'CDN-Cache-Control': 'no-store',
      'Cloudflare-CDN-Cache-Control': 'no-store',
    },
  });
}

function trailingSlashRedirect(url: URL, pathname: string): Response {
  url.pathname = pathname;
  return new Response(null, {
    status: 308,
    headers: {
      'CDN-Cache-Control': 'no-store',
      Location: url.toString(),
      'Cache-Control': 'no-store',
      'Cloudflare-CDN-Cache-Control': 'no-store',
    },
  });
}

function notFound(url: URL, request: Request): Response {
  const response = new Response('Not Found', { status: 404 });
  return isPrivateHeatmapPath(url.pathname)
    ? privateResponse(response, request)
    : response;
}

/** Response decoration for a successful upstream hop; private routes never touch the cache. */
async function finalize(
  request: Request,
  env: WorkerEnv,
  url: URL,
  upstream: Response
): Promise<Response> {
  if (isPrivateHeatmapPath(url.pathname))
    return privateResponse(upstream, request);
  if (wantsMarkdown(request) && isHtmlPagePath(url.pathname))
    return negotiateMarkdown(request, upstream, env);
  return preventHtmlEdgeCache(upstream);
}

async function forward(
  request: Request,
  env: WorkerEnv,
  url: URL,
  route: Route
): Promise<Response> {
  const target = buildTarget(request.url, route);
  let upstream: Response;
  try {
    upstream = await fetchUpstream(request, target);
  } catch (error) {
    return upstreamFailureResponse(request, transportErrorStatus(error));
  }
  const errorStatus = upstreamErrorStatus(upstream.status);
  if (errorStatus) return upstreamFailureResponse(request, errorStatus);
  return finalize(request, env, url, upstream);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const redirectPath = canonicalTrailingSlashRedirect(url.pathname, manifest);
    if (redirectPath) return trailingSlashRedirect(url, redirectPath);
    const route = matchRoute(url.pathname, manifest);
    if (!route) return notFound(url, request);
    return forward(request, env, url, route);
  },
} satisfies ExportedHandler<WorkerEnv>;
