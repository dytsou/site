import { GRID_SIZE } from '../../../../shared/heatmap-contract';
import type {
  Cell,
  Clip,
  Context,
  MatchResult,
  Omitted,
  Point,
  Reason,
  TargetInfo,
} from './types';

type Resolved = { reason: Reason } | { target: TargetInfo };

/** Why a cell cannot belong to this page context, or null when the context matches. */
function contextReason(
  cell: Cell,
  current: Context,
  page: string
): Reason | null {
  if (current.page !== page || current.layout !== cell.layout) return 'layout';
  if (current.viewport !== cell.viewport) return 'viewport';
  return current.theme !== cell.theme ? 'theme' : null;
}

function targetReason(cell: Cell, current: Context): Resolved {
  const targets = current.targets.filter((t) => t.target === cell.target);
  if (!targets.length) return { reason: 'target' };
  const visible = targets.filter((t) => t.visible);
  if (!visible.length) return { reason: 'hidden' };
  const matching = visible.filter((t) => t.state === cell.state);
  if (!matching.length) return { reason: 'state' };
  const target = matching.find((t) => t.cardsMatch);
  return target ? { target } : { reason: 'viewport' };
}

function resolveCellTarget(
  cell: Cell,
  current: Context,
  page: string
): Resolved {
  const reason = contextReason(cell, current, page);
  return reason ? { reason } : targetReason(cell, current);
}

function withinClip(left: number, top: number, clip: Clip): boolean {
  return !(
    left < clip.left ||
    left > clip.right ||
    top < clip.top ||
    top > clip.bottom
  );
}

function projectCell(cell: Cell, target: TargetInfo): Point | null {
  const left =
    target.rect.left + ((cell.x + 0.5) / GRID_SIZE) * target.rect.width;
  const top =
    target.rect.top + ((cell.y + 0.5) / GRID_SIZE) * target.rect.height;
  const clip = target.clip;
  if (clip && !withinClip(left, top, clip)) return null;
  return { left, top, count: cell.count, target: cell.target, clip };
}

/** Merges cells that land on the same pixel of the same target, summing their counts. */
function addPoint(
  compatible: Map<string, Point>,
  cell: Cell,
  point: Point
): void {
  const key = JSON.stringify([cell.target, point.left, point.top, point.clip]);
  const existing = compatible.get(key);
  if (existing) existing.count += cell.count;
  else compatible.set(key, point);
}

/** Select only geometrically compatible, visible target-local cells. Build is diagnostic; authored layout defines compatibility. */
export function matchHeatmapCells(
  cells: Cell[],
  current: Context,
  page: string
): MatchResult {
  const compatible = new Map<string, Point>();
  const omitted: Omitted = {
    layout: 0,
    viewport: 0,
    theme: 0,
    state: 0,
    target: 0,
    hidden: 0,
  };
  let plotted = 0;
  for (const cell of cells) {
    const match = resolveCellTarget(cell, current, page);
    if ('reason' in match) {
      omitted[match.reason] += cell.count;
      continue;
    }
    const point = projectCell(cell, match.target);
    if (!point) {
      omitted.hidden += cell.count;
      continue;
    }
    addPoint(compatible, cell, point);
    plotted += cell.count;
  }
  return { points: [...compatible.values()], plotted, omitted };
}
