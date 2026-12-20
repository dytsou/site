import type { LoadStatus } from '../report/loader';

export type Band = 'narrow' | 'medium' | 'wide' | 'extra-wide';
export type Theme = 'light' | 'dark';
export type OmittedKey =
  'layout' | 'viewport' | 'theme' | 'state' | 'target' | 'hidden';

export interface Filters {
  mode: 'overview' | 'page';
  page?: string;
  range: '7d' | '30d' | '90d';
  viewport: Band | 'all';
}

export interface Cell {
  target: string;
  layout: string;
  build: string;
  viewport: Band;
  theme: string;
  state: string;
  x: number;
  y: number;
  count: number;
}

export interface WindowRange {
  start: string;
  end: string;
  days: number;
}

export interface Report {
  status: 'ready' | 'empty';
  filters: Filters;
  window: WindowRange;
  total: number;
  sampled: boolean;
  pages: { page: string; label: string; count: number; share: number }[];
  targets: { target: string; label: string; count: number; share: number }[];
  days: { date: string; count: number }[];
  cells: Cell[];
  pageViews: {
    status: 'ready' | 'empty' | 'unavailable';
    source: string;
    total?: number;
    host?: string;
    window?: WindowRange;
  };
}

export interface LoadState {
  status: LoadStatus;
  filters: Filters;
  report?: Report;
}

export interface Summary {
  plotted: number;
  omitted: Record<OmittedKey, number>;
}
