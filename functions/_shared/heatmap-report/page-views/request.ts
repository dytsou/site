import {
  HEATMAP_PAGES,
  type ReportFilters,
} from '../../../../shared/heatmap-contract';
import type { ReportWindow } from '../types';

export const GRAPHQL_URL = 'https://api.cloudflare.com/client/v4/graphql';
const GRAPHQL_QUERY = `query HeatmapPageViews($account: String!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) { viewer { accounts(filter: {accountTag: $account}) { rumPageloadEventsAdaptiveGroups(limit: 451, filter: $filter) { count dimensions { requestPath date } } } } }`;

export interface WebAnalyticsConfig {
  token: string;
  site: string;
  host: string;
}

function pageFilter(
  filters: ReportFilters,
  window: ReportWindow,
  config: WebAnalyticsConfig
): Record<string, unknown> {
  return {
    siteTag: config.site,
    requestHost: config.host,
    datetime_geq: window.start,
    datetime_leq: window.end,
    ...(filters.mode === 'page'
      ? { requestPath: filters.page }
      : { requestPath_in: HEATMAP_PAGES.map(({ path }) => path) }),
  };
}

/** The GraphQL request for one filtered page-view query. */
export function pageViewRequest(
  config: WebAnalyticsConfig,
  filters: ReportFilters,
  window: ReportWindow,
  accountId: string | undefined
): RequestInit {
  return {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: {
        account: accountId,
        filter: pageFilter(filters, window, config),
      },
    }),
  };
}
