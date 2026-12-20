import type { ReportFilters } from '../../../shared/heatmap-contract';

export type QueryKind = 'pages' | 'days' | 'targets' | 'cells';

export const LIMITS: Readonly<Record<QueryKind, number>> = Object.freeze({
  pages: 5,
  targets: 500,
  days: 90,
  cells: 5000,
});

export const QUERY_FIELDS: Readonly<Record<QueryKind, readonly string[]>> = {
  pages: ['page'],
  days: ['date'],
  targets: ['target'],
  cells: ['target', 'layout', 'build', 'viewport', 'theme', 'state', 'x', 'y'],
};

export const MAX_BYTES = 524_288;
export const MAX_COUNT = 1_000_000_000_000;
export const MAX_UPSTREAM_REDIRECTS = 2;

export interface ReportWindow {
  start: string;
  end: string;
  days: number;
}

export type Dimension = string | number;

/** Dimensions as returned to the UI, without the internal sampling flag. */
export type ReportRow = Record<string, Dimension | boolean>;

/** One validated aggregate row: its dimensions, a weighted count and a sampling flag. */
export interface AggregateRow extends ReportRow {
  count: number;
  sampled: boolean;
}

export interface HeatmapQueries {
  pages?: string;
  targets?: string;
  cells?: string;
  days: string;
}

export interface UnavailableContext {
  status: 'unavailable';
  source: string;
}

export interface PageViewDay {
  page: string;
  date: string;
  count: number;
}

export interface PageViewContext {
  status: 'ready' | 'empty';
  source: string;
  total: number;
  days: PageViewDay[];
  host: string;
  window: ReportWindow;
}

export interface HeatmapReport {
  status: 'ready' | 'empty';
  filters: ReportFilters;
  window: ReportWindow;
  total: number;
  sampled: boolean;
  pages: { page: string; label: string; count: number; share: number }[];
  targets: { target: string; label: string; count: number; share: number }[];
  days: ReportRow[];
  cells: ReportRow[];
  pageViews: PageViewContext | UnavailableContext;
}
