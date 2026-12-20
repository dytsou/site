import type { ReportFilters } from '../../../../shared/heatmap-contract';
import { exactRow } from '../utils';
import {
  QUERY_FIELDS,
  type AggregateRow,
  type Dimension,
  type QueryKind,
  type ReportWindow,
} from '../types';
import { dimensions } from './dimensions';
import { unwrapRows } from './envelope';
import { weightedCount } from './weights';

export { dimensions } from './dimensions';

function rejectDuplicate(
  values: Record<string, Dimension>,
  seen: Set<string>
): void {
  const key = JSON.stringify(values);
  if (seen.has(key)) throw new TypeError('Duplicate aggregate row');
  seen.add(key);
}

/** Validates one Analytics Engine response and returns weighted, de-duplicated rows. */
export function validateRows(
  payload: unknown,
  kind: QueryKind,
  filters: ReportFilters,
  window: ReportWindow
): AggregateRow[] {
  const seen = new Set<string>();
  return unwrapRows(payload, kind).map((row: unknown): AggregateRow => {
    exactRow(row, [...QUERY_FIELDS[kind], 'count', 'observed', 'maxSample']);
    const values = dimensions(kind, row, filters, window);
    rejectDuplicate(values, seen);
    return { ...values, ...weightedCount(row) };
  });
}
