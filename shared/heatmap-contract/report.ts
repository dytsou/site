import { REPORT_MODES, REPORT_RANGES } from './constants';
import { getHeatmapPage } from './lookup';
import {
  exactFields,
  isBoundedInteger,
  isOneOf,
  isViewportBand,
  record,
} from './guards';
import type { ReportFilters, ReportRange } from './types';

const EIGHT_TRILLION_MS = 8_640_000_000_000_000;

export function validateReportFilters(input: unknown): ReportFilters {
  const filters = record(input);
  const fields =
    filters.mode === 'page'
      ? ['mode', 'range', 'viewport', 'page']
      : ['mode', 'range', 'viewport'];
  exactFields(filters, fields);
  if (
    !isOneOf(REPORT_MODES, filters.mode) ||
    !isOneOf(REPORT_RANGES, filters.range) ||
    (filters.viewport !== 'all' && !isViewportBand(filters.viewport)) ||
    (filters.mode === 'page' && !getHeatmapPage(filters.page))
  ) {
    throw new TypeError('Invalid report filters');
  }
  return Object.fromEntries(
    fields.map((field) => [field, filters[field]])
  ) as unknown as ReportFilters;
}

/**
 * N UTC calendar dates, including today's partial date, ending at now.
 */
export function getReportWindow(
  range: ReportRange,
  now: number = Date.now()
): { start: string; end: string; days: number } {
  if (
    !isOneOf(REPORT_RANGES, range) ||
    !isBoundedInteger(now, EIGHT_TRILLION_MS)
  )
    throw new TypeError('Invalid report window');
  const days = Number.parseInt(range, 10);
  const date = new Date(now);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days + 1);
  return { start: date.toISOString(), end: new Date(now).toISOString(), days };
}
