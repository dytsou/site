import { LIMITS, type QueryKind } from '../types';
import { integer, isRecord } from '../utils';

function envelopeBody(payload: unknown): Record<string, unknown> {
  if (!isRecord(payload) || payload.success === false)
    throw new TypeError('Invalid or truncated aggregate result');
  return payload;
}

function hasErrors(errors: unknown): boolean {
  return Boolean(errors) && (!Array.isArray(errors) || errors.length > 0);
}

/** Checks the Analytics Engine envelope and returns its data rows, bounded by the query limit. */
export function unwrapRows(payload: unknown, kind: QueryKind): unknown[] {
  const {
    errors,
    data,
    rows,
    rows_before_limit_at_least: beforeLimit,
  } = envelopeBody(payload);
  if (
    hasErrors(errors) ||
    !Array.isArray(data) ||
    integer(rows) !== data.length ||
    data.length > LIMITS[kind]
  )
    throw new TypeError('Invalid or truncated aggregate result');
  if (beforeLimit !== undefined && integer(beforeLimit) > LIMITS[kind])
    throw new TypeError('Truncated aggregate result');
  return data;
}
