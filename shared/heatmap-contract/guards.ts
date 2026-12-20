import { VIEWPORT_BANDS } from './constants';
import type { ViewportBand } from './types';

export function isOneOf<T extends string>(
  values: readonly T[],
  value: unknown
): value is T {
  return (
    typeof value === 'string' && (values as readonly string[]).includes(value)
  );
}

export function isViewportBand(value: unknown): value is ViewportBand {
  return VIEWPORT_BANDS.some((band) => band.id === value);
}

export function isBoundedInteger(value: unknown, max: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= max
  );
}

export function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new TypeError('Invalid contract object');
  return input as Record<string, unknown>;
}

export function exactFields(
  input: Record<string, unknown>,
  fields: readonly string[]
): void {
  if (
    Object.keys(input).length !== fields.length ||
    !fields.every((field) => Object.hasOwn(input, field))
  ) {
    throw new TypeError('Invalid contract fields');
  }
}
