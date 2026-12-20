import {
  getReportWindow,
  validateReportFilters,
  type ReportFilters,
} from '../../../shared/heatmap-contract';
import type { Env } from '../../env';
import {
  assembleReport,
  assertReportSize,
  summarizeAggregates,
} from './assemble';
import { buildHeatmapQueries } from './queries';
import { assertReportConfiguration, runQueries, type ReportEnv } from './run';
import type { HeatmapReport, ReportWindow } from './types';

export type {
  AggregateRow,
  HeatmapQueries,
  HeatmapReport,
  PageViewContext,
  ReportWindow,
  UnavailableContext,
} from './types';
export { buildHeatmapQueries } from './queries';

interface ReadReportOptions {
  fetchImpl?: typeof fetch;
  now?: number;
  timeoutMs?: number;
  onStage?: (stage: string) => void;
}

interface QueryContext {
  filters: ReportFilters;
  window: ReportWindow;
  env: ReportEnv;
  now: number;
  fetchImpl: typeof fetch;
  timeoutMs: number;
  onStage: (stage: string) => void;
}

/** Validates the filters and derives the time window; invalid input throws before any read. */
function prepareReport(input: unknown, now: number) {
  const filters = validateReportFilters(input);
  return { filters, window: getReportWindow(filters.range, now) };
}

async function collectAggregates(context: QueryContext) {
  const { filters, window, env, now, fetchImpl, timeoutMs, onStage } = context;
  onStage('build Analytics Engine queries');
  return runQueries(
    buildHeatmapQueries(filters, env, now),
    env,
    filters,
    window,
    fetchImpl,
    timeoutMs,
    onStage
  );
}

/** Bounded aggregates only. Read failures throw; handlers never turn them into zero. */
export async function readHeatmapReport(
  input: unknown,
  env: Env,
  options: ReadReportOptions = {}
): Promise<HeatmapReport> {
  const {
    fetchImpl = fetch,
    now = Date.now(),
    timeoutMs = 5000,
    onStage = () => {},
  } = options;
  onStage('validate report filters');
  const { filters, window } = prepareReport(input, now);
  assertReportConfiguration(env);
  const aggregates = await collectAggregates({
    filters,
    window,
    env,
    now,
    fetchImpl,
    timeoutMs,
    onStage,
  });
  onStage('aggregate report rows');
  const summary = summarizeAggregates(aggregates);
  onStage('load page view context');
  const result = await assembleReport({
    filters,
    window,
    aggregates,
    summary,
    env,
    fetchImpl,
    timeoutMs,
    onStage,
  });
  onStage('check report response size');
  assertReportSize(result);
  return result;
}
