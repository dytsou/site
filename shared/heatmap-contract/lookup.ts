import { GRID_SIZE, HEATMAP_PAGES, VIEWPORT_BANDS } from './constants';
import { HEATMAP_TARGETS } from './targets';
import type { HeatmapPage, HeatmapTarget, ViewportBand } from './types';

const pageByPath = new Map(
  HEATMAP_PAGES.map((page) => [page.path, page] as const)
);
const targetById = new Map(
  HEATMAP_TARGETS.map((target) => [target.id, target] as const)
);

export function getHeatmapPage(path: unknown): Readonly<HeatmapPage> | null {
  if (typeof path !== 'string') return null;
  return pageByPath.get(path) ?? null;
}

export function getHeatmapTarget(
  page: unknown,
  id: unknown
): Readonly<HeatmapTarget> | null {
  if (typeof page !== 'string' || typeof id !== 'string') return null;
  const target = targetById.get(id);
  return target?.pages.includes(page) ? target : null;
}

export function getViewportBand(width: number): ViewportBand {
  if (!Number.isFinite(width) || width <= 0)
    throw new TypeError('Invalid viewport width');
  const band = VIEWPORT_BANDS.findLast((band) => width >= band.minWidth);
  if (!band) throw new TypeError('Invalid viewport width');
  return band.id;
}

export function quantizeTargetPoint(
  x: number,
  y: number
): { x: number; y: number } {
  if (
    ![x, y].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)
  ) {
    throw new TypeError('Invalid target point');
  }
  return {
    x: Math.min(GRID_SIZE - 1, Math.floor(x * GRID_SIZE)),
    y: Math.min(GRID_SIZE - 1, Math.floor(y * GRID_SIZE)),
  };
}
