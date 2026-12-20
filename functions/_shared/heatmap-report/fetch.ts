import { readBoundedJson } from '../access';
import {
  followableRedirect,
  inspectRedirect,
  rejectionReason,
  type RedirectInspection,
} from './redirects';
import { MAX_BYTES } from './types';

interface FetchJsonOptions {
  onStage?: (stage: string) => void;
  label?: string;
}

/** Logs the classification of a refused redirect, never its URL or credentials. */
function logRejectedRedirect(
  label: string,
  status: number,
  target: RedirectInspection,
  reason: string
): void {
  console.error('heatmap_upstream_redirect_rejected', {
    target: label,
    status,
    destination: target.kind,
    reason,
  });
}

/** Best-effort: discarding a redirect body never changes the outcome. */
async function discardBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // Discarding the redirect body is best-effort.
  }
}

function fetchWithSafeRedirects(
  url: string,
  init: RequestInit,
  fetchImpl: typeof fetch,
  signal: AbortSignal,
  label: string
): Promise<Response> {
  const source = new URL(url);
  const visited = new Set([source.href]);

  async function fetchRedirectHop(
    currentUrl: string,
    count: number
  ): Promise<Response> {
    // Workers forwards every header when redirect mode is "follow". Inspect
    // redirects manually so the bearer token stays on the Cloudflare API host.
    const response = await fetchImpl(currentUrl, {
      ...init,
      redirect: 'manual',
      signal,
    });
    if (response.status < 300 || response.status >= 400) return response;

    const target = inspectRedirect(
      source,
      currentUrl,
      response.headers.get('location')
    );
    const next = followableRedirect(response.status, target, visited, count);
    if (next === null) {
      logRejectedRedirect(
        label,
        response.status,
        target,
        rejectionReason(target, visited, count)
      );
      throw new Error('Upstream unavailable');
    }

    visited.add(next.href);
    // Redirect hops stay ordered so each response is discarded before the next fetch.
    await discardBody(response);
    return fetchRedirectHop(next.href, count + 1);
  }

  return fetchRedirectHop(source.href, 0);
}

export async function fetchJson(
  url: string,
  init: RequestInit,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  { onStage = () => {}, label = 'upstream' }: FetchJsonOptions = {}
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    onStage(`${label}: fetch request`);
    const response = await fetchWithSafeRedirects(
      url,
      init,
      fetchImpl,
      controller.signal,
      label
    );
    if (!response.ok)
      console.error('heatmap_upstream_http_failure', {
        status: response.status,
      });
    onStage(`${label}: read response body`);
    return await readBoundedJson(response, {
      maxBytes: MAX_BYTES,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}
