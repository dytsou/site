import {
  DEFAULT_INPUT,
  DEFAULT_OUTPUT_DIR,
  DEFAULT_SIZES,
  PRIMARY_OUTPUT,
  PRIMARY_SIZE,
} from './options';

export function usage(): string {
  return `Usage: pnpm generate:favicons [options]

Generate square PNG favicons from public/assets/favicon.svg.

Options:
  -i, --input <path>       SVG source (default: ${DEFAULT_INPUT})
  -o, --output-dir <path>  Output directory (default: ${DEFAULT_OUTPUT_DIR})
  -s, --sizes <list>       Comma-separated pixel sizes (default: ${DEFAULT_SIZES.join(',')})
  -h, --help               Show this help

The default output also refreshes ${PRIMARY_OUTPUT} at ${PRIMARY_SIZE}x${PRIMARY_SIZE}.
`;
}
