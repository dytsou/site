import { MAX_COUNT } from './types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isOneOf<T extends string>(
  values: readonly T[],
  value: unknown
): value is T {
  return (
    typeof value === 'string' && (values as readonly string[]).includes(value)
  );
}

function isIntegerInput(value: unknown): boolean {
  return (
    typeof value === 'number' ||
    (typeof value === 'string' && /^(0|[1-9]\d*)$/.test(value))
  );
}

function isInRange(number: number, min: number, max: number): boolean {
  return Number.isSafeInteger(number) && number >= min && number <= max;
}

export function integer(value: unknown, min = 0, max = MAX_COUNT): number {
  if (!isIntegerInput(value)) throw new TypeError('Invalid aggregate number');
  const number = Number(value);
  if (!isInRange(number, min, max))
    throw new TypeError('Invalid aggregate number');
  return number;
}

export function identifier(value: unknown, max = 96): string {
  if (
    typeof value !== 'string' ||
    value.length > max ||
    !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(value)
  )
    throw new TypeError('Invalid aggregate dimension');
  return value;
}

export function exactRow(
  row: unknown,
  fields: readonly string[]
): asserts row is Record<string, unknown> {
  if (
    !isRecord(row) ||
    Object.keys(row).length !== fields.length ||
    !fields.every((field) => Object.hasOwn(row, field))
  )
    throw new TypeError('Invalid aggregate row');
}
