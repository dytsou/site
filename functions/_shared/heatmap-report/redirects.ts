import { MAX_UPSTREAM_REDIRECTS } from './types';

export interface RedirectInspection {
  kind: string;
  url: URL | null;
}

const rejected = (kind: string): RedirectInspection => ({ kind, url: null });

function resolveLocation(
  source: URL,
  currentUrl: string,
  location: string
): RedirectInspection {
  const url = new URL(location, currentUrl);
  if (url.username || url.password) return rejected('credentials_in_location');
  if (url.protocol !== 'https:' || url.origin !== source.origin)
    return rejected('cross_origin');
  return {
    kind:
      url.pathname === source.pathname ? 'same_path' : 'same_origin_other_path',
    url,
  };
}

/** Classifies a redirect Location against the origin of the first request. */
export function inspectRedirect(
  source: URL,
  currentUrl: string,
  location: string | null
): RedirectInspection {
  if (!location) return rejected('missing_location');
  if (source.origin !== 'https://api.cloudflare.com')
    return rejected('untrusted_source');
  try {
    return resolveLocation(source, currentUrl, location);
  } catch {
    return rejected('invalid_location');
  }
}

/** The next hop, only for 307/308 to an unvisited URL within the hop budget. */
export function followableRedirect(
  status: number,
  target: RedirectInspection,
  visited: ReadonlySet<string>,
  count: number
): URL | null {
  const url = target.url;
  if (
    (status !== 307 && status !== 308) ||
    url === null ||
    count >= MAX_UPSTREAM_REDIRECTS ||
    visited.has(url.href)
  )
    return null;
  return url;
}

/** Why a redirect was refused: destination first, then loop, budget, and method. */
export function rejectionReason(
  target: RedirectInspection,
  visited: ReadonlySet<string>,
  count: number
): string {
  if (!target.url) return target.kind;
  if (visited.has(target.url.href)) return 'redirect_loop';
  if (count >= MAX_UPSTREAM_REDIRECTS) return 'too_many_redirects';
  return 'method_change_not_allowed';
}
