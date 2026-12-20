import {
  HEATMAP_PAGES,
  getReportWindow,
  validateReportFilters,
  type ReportFilters,
} from '../../../shared/heatmap-contract';
import type { Env } from '../../env';
import { HEATMAP_COLUMNS as C, HEATMAP_DATASET } from '../heatmap-storage';
import { LIMITS, type HeatmapQueries, type ReportWindow } from './types';

const COUNTS =
  'SUM(_sample_interval) AS count, COUNT() AS observed, MAX(_sample_interval) AS maxSample';
const CELL_COLUMNS = `${C.target} AS target, ${C.layout} AS layout, ${C.build} AS build, ${C.viewport} AS viewport, ${C.theme} AS theme, ${C.state} AS state, ${C.x} AS x, ${C.y} AS y`;
const CELL_GROUPS = [
  C.target,
  C.layout,
  C.build,
  C.viewport,
  C.theme,
  C.state,
  C.x,
  C.y,
].join(', ');

function datasetName(env: Env): string {
  const name = env.HEATMAP_DATASET ?? HEATMAP_DATASET;
  if (typeof name !== 'string' || !/^[a-zA-Z]\w{0,63}$/.test(name))
    throw new TypeError('Invalid dataset');
  return name;
}

/** Time window and page/viewport filters as one SQL predicate. */
function whereClause(filters: ReportFilters, window: ReportWindow): string {
  const pages = HEATMAP_PAGES.map(({ path }) => `'${path}'`).join(', ');
  const conditions = [
    `timestamp >= toDateTime(${Date.parse(window.start) / 1000})`,
    `timestamp <= toDateTime(${Math.floor(Date.parse(window.end) / 1000)})`,
    `${C.version} = 1`,
    `${C.page} IN (${pages})`,
  ];
  if (filters.mode === 'page') conditions.push(`${C.page} = '${filters.page}'`);
  if (filters.viewport !== 'all')
    conditions.push(`${C.viewport} = '${filters.viewport}'`);
  return conditions.join(' AND ');
}

/** One bounded, fixed-shape SELECT. The limit plus one detects truncation. */
function aggregateQuery(
  dataset: string,
  where: string,
  columns: string,
  groups: string,
  limit: number,
  extra = ''
): string {
  return `SELECT ${columns}, ${COUNTS} FROM ${dataset} WHERE ${where}${extra} GROUP BY ${groups} LIMIT ${limit + 1} FORMAT JSON`;
}

function overviewQueries(
  dataset: string,
  where: string,
  days: string
): HeatmapQueries {
  return {
    pages: aggregateQuery(
      dataset,
      where,
      `${C.page} AS page`,
      C.page,
      LIMITS.pages
    ),
    days,
  };
}

function pageQueries(
  dataset: string,
  where: string,
  days: string
): HeatmapQueries {
  return {
    targets: aggregateQuery(
      dataset,
      where,
      `${C.target} AS target`,
      C.target,
      LIMITS.targets
    ),
    days,
    cells: aggregateQuery(
      dataset,
      where,
      CELL_COLUMNS,
      CELL_GROUPS,
      LIMITS.cells,
      ` AND ${C.kind} = 'pointer'`
    ),
  };
}

/** All interpolated dimensions come from exact enums; SQL is never client input. */
export function buildHeatmapQueries(
  input: unknown,
  env: Env,
  now: number = Date.now()
): HeatmapQueries {
  const filters = validateReportFilters(input);
  const window = getReportWindow(filters.range, now);
  const dataset = datasetName(env);
  const where = whereClause(filters, window);
  const days = aggregateQuery(
    dataset,
    where,
    "formatDateTime(timestamp, '%Y-%m-%d') AS date",
    'date',
    LIMITS.days
  );
  return filters.mode === 'overview'
    ? overviewQueries(dataset, where, days)
    : pageQueries(dataset, where, days);
}
