import type { Env } from '../../env';
import { validateRows } from './aggregate';
import { fetchJson } from './fetch';
import type {
  AggregateRow,
  HeatmapQueries,
  QueryKind,
  ReportWindow,
} from './types';
import type { ReportFilters } from '../../../shared/heatmap-contract';

export type ReportEnv = Env & {
  HEATMAP_ACCOUNT_ID: string;
  HEATMAP_READ_TOKEN: string;
};

const QUERY_STAGES: Record<QueryKind, string> = {
  pages: 'fetch page aggregate',
  days: 'fetch daily aggregate',
  targets: 'fetch target aggregate',
  cells: 'fetch heatmap cell aggregate',
};

export function assertReportConfiguration(env: Env): asserts env is ReportEnv {
  if (
    typeof env.HEATMAP_ACCOUNT_ID !== 'string' ||
    !/^[a-f0-9]{32}$/.test(env.HEATMAP_ACCOUNT_ID) ||
    typeof env.HEATMAP_READ_TOKEN !== 'string' ||
    !env.HEATMAP_READ_TOKEN ||
    env.HEATMAP_READ_TOKEN.length > 4096
  )
    throw new Error('Report configuration unavailable');
}

/** Runs the bounded queries one at a time, so each response is released before the next. */
export async function runQueries(
  queries: HeatmapQueries,
  env: ReportEnv,
  filters: ReportFilters,
  window: ReportWindow,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  onStage: (stage: string) => void
): Promise<Partial<Record<QueryKind, AggregateRow[]>>> {
  const aggregates: Partial<Record<QueryKind, AggregateRow[]>> = {};
  for (const kind of Object.keys(queries) as (keyof HeatmapQueries)[]) {
    const sql = queries[kind];
    if (sql === undefined) continue;
    onStage(QUERY_STAGES[kind]);
    const payload = await fetchJson(
      `https://api.cloudflare.com/client/v4/accounts/${env.HEATMAP_ACCOUNT_ID}/analytics_engine/sql`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.HEATMAP_READ_TOKEN}`,
          'Content-Type': 'text/plain',
        },
        body: sql,
      },
      fetchImpl,
      timeoutMs,
      { onStage, label: QUERY_STAGES[kind] }
    );
    onStage('validate Analytics Engine response');
    aggregates[kind] = validateRows(payload, kind, filters, window);
  }
  return aggregates;
}
