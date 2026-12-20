import type {
  HeatmapPage,
  HeatmapTheme,
  ReportMode,
  ReportRange,
  ViewportBandDefinition,
} from './types';

export const HEATMAP_VERSION = 1;
export const GRID_SIZE = 16;
export const MAX_EVENT_BYTES = 2048;
export const MAX_PAGE_COORDINATE = 100_000;
export const MAX_EVENT_AGE_MS = 86_400_000;
export const MAX_EVENT_FUTURE_MS = 300_000;
export const HEATMAP_PRIVATE_PATH = '/insights/';

export const HEATMAP_PAGES: readonly Readonly<HeatmapPage>[] = Object.freeze([
  Object.freeze({ path: '/', label: 'Home', layout: 'home-v1' }),
  Object.freeze({ path: '/about/', label: 'About', layout: 'about-v1' }),
  Object.freeze({
    path: '/experiences/',
    label: 'Experiences',
    layout: 'experiences-v1',
  }),
  Object.freeze({
    path: '/projects/',
    label: 'Projects',
    layout: 'projects-v1',
  }),
  Object.freeze({ path: '/contact/', label: 'Contact', layout: 'contact-v1' }),
]);

// These thresholds also define the featured carousel's 1/2/3/4-card grouping.
export const VIEWPORT_BANDS: readonly Readonly<ViewportBandDefinition>[] =
  Object.freeze([
    Object.freeze({ id: 'narrow', minWidth: 0, cardsPerSlide: 1 }),
    Object.freeze({ id: 'medium', minWidth: 640, cardsPerSlide: 2 }),
    Object.freeze({ id: 'wide', minWidth: 1024, cardsPerSlide: 3 }),
    Object.freeze({ id: 'extra-wide', minWidth: 1440, cardsPerSlide: 4 }),
  ]);

export const REPORT_RANGES: readonly ReportRange[] = Object.freeze([
  '7d',
  '30d',
  '90d',
]);
export const REPORT_MODES: readonly ReportMode[] = Object.freeze([
  'overview',
  'page',
]);
export const HEATMAP_THEMES: readonly HeatmapTheme[] = Object.freeze([
  'light',
  'dark',
]);
