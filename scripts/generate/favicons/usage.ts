import {
  DEFAULT_INPUT,
  DEFAULT_OUTPUT_DIR,
  DEFAULT_SIZES,
  PRIMARY_OUTPUT,
  PRIMARY_SIZE,
} from './options';

export function usage(): string {
  return `Usage: pnpm generate:favicons [options]

Generate square PNG favicons from ${DEFAULT_INPUT} into ${DEFAULT_OUTPUT_DIR}.
Paths are fixed; only the sizes can be chosen.

Options:
  -s, --sizes <list>  Comma-separated pixel sizes (default: ${DEFAULT_SIZES.join(',')})
  -h, --help          Show this help

The default output also refreshes ${PRIMARY_OUTPUT} at ${PRIMARY_SIZE}x${PRIMARY_SIZE}.
`;
}
