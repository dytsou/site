import { parseArgs } from 'node:util';

export const DEFAULT_INPUT = 'public/assets/favicon.svg';
export const DEFAULT_OUTPUT_DIR = 'public/assets/favicons';
export const PRIMARY_OUTPUT = 'public/assets/favicon.png';
export const PRIMARY_SIZE = 512;
export const DEFAULT_SIZES = [
  16,
  32,
  48,
  64,
  128,
  180,
  192,
  256,
  384,
  PRIMARY_SIZE,
];

/** The command line takes only sizes: paths are fixed, so no argument can point the generator elsewhere. */
export interface FaviconOptions {
  sizes: number[];
  help: boolean;
}

export function parseSizes(value: string): number[] {
  const sizes = value.split(',').map((rawSize) => {
    const size = Number(rawSize.trim());
    if (!Number.isInteger(size) || size <= 0)
      throw new Error(`Invalid icon size: ${rawSize}`);
    return size;
  });
  return [...new Set(sizes)];
}

export function parseFaviconArgs(args: string[]): FaviconOptions {
  const { values } = parseArgs({
    args,
    strict: true,
    options: {
      sizes: { type: 'string', short: 's' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  return {
    sizes:
      values.sizes === undefined ? DEFAULT_SIZES : parseSizes(values.sizes),
    help: values.help ?? false,
  };
}
