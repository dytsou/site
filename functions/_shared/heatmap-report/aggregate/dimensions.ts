import {
  GRID_SIZE,
  HEATMAP_THEMES,
  VIEWPORT_BANDS,
  getHeatmapPage,
  type ReportFilters,
} from '../../../../shared/heatmap-contract';
import { identifier, integer, isOneOf } from '../utils';
import type { Dimension, QueryKind, ReportWindow } from '../types';

type Row = Record<string, unknown>;
type RowDimensions = Record<string, Dimension>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const BUILD_PATTERN = /^(?:local|[a-f0-9]{7,40})$/;

function isDateInWindow(date: unknown, window: ReportWindow): date is string {
  return (
    typeof date === 'string' &&
    DATE_PATTERN.test(date) &&
    date >= window.start.slice(0, 10) &&
    date <= window.end.slice(0, 10)
  );
}

/** Historical layout revisions and retired IDs remain counts, so the UI can decide what to overlay. */
function isKnownCellContext(row: Row, filters: ReportFilters): boolean {
  return (
    typeof row.build === 'string' &&
    BUILD_PATTERN.test(row.build) &&
    VIEWPORT_BANDS.some(({ id }) => id === row.viewport) &&
    isOneOf(HEATMAP_THEMES, row.theme) &&
    (filters.viewport === 'all' || filters.viewport === row.viewport)
  );
}

function gridCoordinate(value: unknown): number {
  return integer(value, 0, GRID_SIZE - 1);
}

export function pageDimension(page: unknown): RowDimensions {
  if (!getHeatmapPage(page)) throw new TypeError('Invalid aggregate page');
  return { page: page as string };
}

export function dayDimension(
  date: unknown,
  window: ReportWindow
): RowDimensions {
  if (!isDateInWindow(date, window))
    throw new TypeError('Invalid aggregate date');
  return { date };
}

export function targetDimension(row: Row): RowDimensions {
  return { target: identifier(row.target) };
}

export function cellDimensions(
  row: Row,
  filters: ReportFilters
): RowDimensions {
  const target = identifier(row.target);
  const layout = identifier(row.layout, 64);
  const state = identifier(row.state);
  if (!isKnownCellContext(row, filters))
    throw new TypeError('Invalid aggregate layout');
  return {
    target,
    layout,
    build: row.build as string,
    viewport: row.viewport as string,
    theme: row.theme as string,
    state,
    x: gridCoordinate(row.x),
    y: gridCoordinate(row.y),
  };
}

/** Dispatches one raw row to the validator for its query kind. */
export function dimensions(
  kind: QueryKind,
  row: Row,
  filters: ReportFilters,
  window: ReportWindow
): RowDimensions {
  switch (kind) {
    case 'pages':
      return pageDimension(row.page);
    case 'days':
      return dayDimension(row.date, window);
    case 'targets':
      return targetDimension(row);
    case 'cells':
      return cellDimensions(row, filters);
  }
}
