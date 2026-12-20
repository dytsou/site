import type { ReportFilters } from '../../../shared/heatmap-contract';
import type { Env } from '../../env';
import { pageViewContext } from './page-views';
import { pageShares, targetShares, withoutSampled } from './shares';
import { integer } from './utils';
import {
  MAX_BYTES,
  type AggregateRow,
  type HeatmapReport,
  type QueryKind,
  type ReportWindow,
} from './types';

export interface AggregateSummary {
  primary: AggregateRow[];
  total: number;
  sampled: boolean;
}

/** Picks the query that defines the report's universe and checks the others agree with it. */
export function summarizeAggregates(
  aggregates: Partial<Record<QueryKind, AggregateRow[]>>
): AggregateSummary {
  const primary = aggregates.pages ?? aggregates.targets ?? [];
  const total = primary.reduce((sum, row) => integer(sum + row.count), 0);
  const sampled = Object.values(aggregates).some((rows) =>
    rows?.some((row) => row.sampled)
  );
  if (!total && (aggregates.days?.length || aggregates.cells?.length))
    throw new TypeError('Inconsistent empty aggregate');
  return { primary, total, sampled };
}

export interface AssembleInput {
  filters: ReportFilters;
  window: ReportWindow;
  aggregates: Partial<Record<QueryKind, AggregateRow[]>>;
  summary: AggregateSummary;
  env: Env;
  fetchImpl: typeof fetch;
  timeoutMs: number;
  onStage: (stage: string) => void;
}

/** Shapes the public report: shares per page or target, sorted daily rows, cell rows and page views. */
export async function assembleReport(
  input: AssembleInput
): Promise<HeatmapReport> {
  const {
    filters,
    window,
    aggregates,
    summary: { primary, total, sampled },
    env,
    fetchImpl,
    timeoutMs,
    onStage,
  } = input;
  return {
    status: total ? 'ready' : 'empty',
    filters,
    window,
    total,
    sampled,
    pages: filters.mode === 'overview' ? pageShares(primary, total) : [],
    targets:
      filters.mode === 'page' ? targetShares(primary, total, filters.page) : [],
    days: (aggregates.days ?? [])
      .map(withoutSampled)
      .sort((a, b) => String(a.date).localeCompare(String(b.date))),
    cells: (aggregates.cells ?? []).map(withoutSampled),
    pageViews: await pageViewContext(
      filters,
      window,
      env,
      fetchImpl,
      timeoutMs,
      onStage
    ),
  };
}

/** Rejects reports that would exceed the response budget. */
export function assertReportSize(report: HeatmapReport): void {
  if (new TextEncoder().encode(JSON.stringify(report)).byteLength > MAX_BYTES)
    throw new TypeError('Report too large');
}
