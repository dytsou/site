import {
  buildHeatmapQueries,
  readHeatmapReport,
} from '../../../functions/_shared/heatmap-report';

type ReadParams = Parameters<typeof readHeatmapReport>;
type QueryParams = Parameters<typeof buildHeatmapQueries>;

/** Tests pass partial fixtures; these wrappers keep the production signatures out of each test. */
export function readReport(
  filters: unknown,
  env: object,
  options: object = {}
) {
  return readHeatmapReport(
    filters as ReadParams[0],
    env as ReadParams[1],
    options as ReadParams[2]
  );
}

export function buildQueries(filters: unknown, env: object, now: number) {
  return buildHeatmapQueries(
    filters as QueryParams[0],
    env as QueryParams[1],
    now
  );
}

export type Filters = Record<string, string>;
export type Rows = Partial<
  Record<
    'targets' | 'days' | 'cells' | 'pages',
    Record<string, string | number>[]
  >
>;

export const NOW = Date.parse('2026-10-04T12:00:00Z');

export const FILTERS = {
  mode: 'page',
  page: '/',
  range: '7d',
  viewport: 'all',
} as Filters;
export const ENV = {
  HEATMAP_ACCOUNT_ID: 'a'.repeat(32),
  HEATMAP_READ_TOKEN: 'private-token',
};

export const weighted = (
  count: number,
  observed: number,
  maxSample: number
) => ({
  count: String(count),
  observed: String(observed),
  maxSample: String(maxSample),
});

export const target = (
  id: string,
  count: number,
  observed: number,
  sample: number
) => ({
  target: id,
  ...weighted(count, observed, sample),
});

export const DAY = { date: '2026-10-04', ...weighted(13, 4, 5) };

export const CELL = {
  target: 'home.projects',
  layout: 'home-v1',
  build: 'abcdef1',
  viewport: 'narrow',
  theme: 'light',
  state: 'default',
  x: 2,
  y: 3,
  ...weighted(11, 3, 5),
};

function sqlKind(sql: string): keyof Rows {
  if (sql.includes(' AS x')) return 'cells';
  if (sql.includes(' AS date')) return 'days';
  if (sql.includes(' AS target')) return 'targets';
  return 'pages';
}

/** Answers each fixed query shape with the rows supplied for it. */
export function fixture(rows: Rows): typeof fetch {
  return ((_url: string | URL | Request, init?: RequestInit) => {
    const data = rows[sqlKind(String(init?.body ?? ''))] ?? [];
    return Promise.resolve(Response.json({ data, rows: data.length }));
  }) as unknown as typeof fetch;
}
