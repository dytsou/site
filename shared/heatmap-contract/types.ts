/**
 * Portable public telemetry contract types. Authored IDs and labels are the only
 * target metadata sent to the report; DOM text and destination URLs are never
 * telemetry dimensions.
 */

export type ViewportBand = 'narrow' | 'medium' | 'wide' | 'extra-wide';
export type HeatmapTheme = 'light' | 'dark';
export type ReportRange = '7d' | '30d' | '90d';
export type ReportMode = 'overview' | 'page';

export interface HeatmapPage {
  path: string;
  label: string;
  layout: string;
}

export interface HeatmapTarget {
  id: string;
  label: string;
  pages: readonly string[];
  states: readonly string[];
  projectIndex?: number;
  carousel?: boolean;
  slideIndex?: number;
}

export interface ViewportBandDefinition {
  id: ViewportBand;
  minWidth: number;
  cardsPerSlide: number;
}

interface HeatmapEventBase {
  version: 1;
  page: string;
  target: string;
  layout: string;
  build: string;
  viewport: ViewportBand;
  theme: HeatmapTheme;
  state: string;
  time: number;
}

export interface HeatmapPointerEvent extends HeatmapEventBase {
  kind: 'pointer';
  x: number;
  y: number;
  pageX: number;
  pageY: number;
}

export interface HeatmapKeyboardEvent extends HeatmapEventBase {
  kind: 'keyboard';
}

export type HeatmapEvent = HeatmapPointerEvent | HeatmapKeyboardEvent;

export type ReportFilters =
  | { mode: 'overview'; range: ReportRange; viewport: ViewportBand | 'all' }
  | {
      mode: 'page';
      page: string;
      range: ReportRange;
      viewport: ViewportBand | 'all';
    };
