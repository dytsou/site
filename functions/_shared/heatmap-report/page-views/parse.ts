import {
  getHeatmapPage,
  type ReportFilters,
} from '../../../../shared/heatmap-contract';
import { dimensions } from '../aggregate';
import { exactRow, integer, isRecord } from '../utils';
import type { PageViewDay, ReportWindow } from '../types';

const invalidContext = (): TypeError => new TypeError('Invalid context');

const isString = (value: unknown): value is string => typeof value === 'string';

function hasGraphqlErrors(errors: unknown): boolean {
  return Boolean(errors) && (!Array.isArray(errors) || errors.length > 0);
}

/** The viewer's accounts, which must be exactly one for a single-site query. */
function singleAccount(payload: unknown): unknown[] {
  if (!isRecord(payload) || hasGraphqlErrors(payload.errors))
    throw invalidContext();
  const viewer = isRecord(payload.data) ? payload.data.viewer : undefined;
  const accounts = isRecord(viewer) ? viewer.accounts : undefined;
  if (!Array.isArray(accounts) || accounts.length !== 1) throw invalidContext();
  return accounts;
}

/** The page-view groups of the one account, bounded by the query limit. */
function groupRows(accounts: unknown[]): unknown[] {
  const account: unknown = accounts[0];
  const rows = isRecord(account)
    ? account.rumPageloadEventsAdaptiveGroups
    : undefined;
  if (!Array.isArray(rows) || rows.length > 450) throw invalidContext();
  return rows;
}

export function accountRows(payload: unknown): unknown[] {
  return groupRows(singleAccount(payload));
}

/** Parses the GraphQL response into one validated row per page and date. */
export function parseDays(
  rows: unknown[],
  filters: ReportFilters,
  window: ReportWindow
): PageViewDay[] {
  const seen = new Set<string>();
  return rows.map((row: unknown): PageViewDay => {
    exactRow(row, ['count', 'dimensions']);
    exactRow(row.dimensions, ['requestPath', 'date']);
    const { requestPath: page, date } = row.dimensions;
    if (
      !isString(page) ||
      !isString(date) ||
      !getHeatmapPage(page) ||
      (filters.mode === 'page' && page !== filters.page)
    )
      throw new TypeError('Invalid context page');
    dimensions('days', { date }, filters, window);
    const key = `${page}:${date}`;
    if (seen.has(key)) throw new TypeError('Duplicate context');
    seen.add(key);
    return { page, date, count: integer(row.count) };
  });
}
