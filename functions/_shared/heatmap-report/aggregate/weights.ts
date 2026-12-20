import { integer } from '../utils';

export interface WeightedCount {
  count: number;
  sampled: boolean;
}

function assertConsistentWeights(
  count: number,
  observed: number,
  maxSample: number
): void {
  if (
    count < observed ||
    count < maxSample ||
    count > observed * maxSample ||
    (maxSample === 1 && count !== observed)
  )
    throw new TypeError('Invalid weighted aggregate');
}

/** Reads the weighted count of one row and checks it against observed events and sampling. */
export function weightedCount(row: Record<string, unknown>): WeightedCount {
  const count = integer(row.count, 1);
  const observed = integer(row.observed, 1);
  const maxSample = integer(row.maxSample, 1, 1_000_000_000);
  assertConsistentWeights(count, observed, maxSample);
  return { count, sampled: maxSample > 1 };
}
