import type { ReportFilters } from '../../../../shared/heatmap-contract';
import type { Env } from '../../../env';
import { fetchJson } from '../fetch';
import { integer } from '../utils';
import type {
  PageViewContext,
  PageViewDay,
  ReportWindow,
  UnavailableContext,
} from '../types';
import { parseDays, accountRows } from './parse';
import {
  GRAPHQL_URL,
  pageViewRequest,
  type WebAnalyticsConfig,
} from './request';

export function unavailableContext(): UnavailableContext {
  return { status: 'unavailable', source: 'Cloudflare Web Analytics' };
}

function isToken(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 4096;
}

function isSiteTag(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
}

function isHost(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9.-]{1,253}$/.test(value);
}

/** Web Analytics is read only for all-viewport views, with complete and well-formed bindings. */
function webAnalyticsConfig(
  env: Env,
  filters: ReportFilters
): WebAnalyticsConfig | null {
  const {
    HEATMAP_WEB_ANALYTICS_TOKEN: token,
    HEATMAP_WEB_ANALYTICS_SITE_TAG: site,
    HEATMAP_WEB_ANALYTICS_HOST: host,
  } = env;
  if (
    filters.viewport !== 'all' ||
    !isToken(token) ||
    !isSiteTag(site) ||
    !isHost(host)
  )
    return null;
  return { token, site, host };
}

function summarizePageViews(
  days: PageViewDay[],
  host: string,
  window: ReportWindow
): PageViewContext {
  const total = days.reduce((sum, row) => integer(sum + row.count), 0);
  return {
    status: total ? 'ready' : 'empty',
    source: 'Cloudflare Web Analytics',
    total,
    days,
    host,
    window,
  };
}

/** Web Analytics page views, shown beside Analytics Engine counts. Failures degrade to unavailable. */
export async function pageViewContext(
  filters: ReportFilters,
  window: ReportWindow,
  env: Env,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  onStage: (stage: string) => void = () => {}
): Promise<PageViewContext | UnavailableContext> {
  const config = webAnalyticsConfig(env, filters);
  if (!config) return unavailableContext();
  try {
    const payload = await fetchJson(
      GRAPHQL_URL,
      pageViewRequest(config, filters, window, env.HEATMAP_ACCOUNT_ID),
      fetchImpl,
      timeoutMs,
      { onStage, label: 'fetch page-view context' }
    );
    return summarizePageViews(
      parseDays(accountRows(payload), filters, window),
      config.host,
      window
    );
  } catch {
    console.error('heatmap_page_views_unavailable');
    return unavailableContext();
  }
}
