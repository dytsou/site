import { matchHeatmapCells } from './cells';
import { renderHeatmapOverlay } from './overlay';
import { readPreview } from './geometry';
import type { Cell, FrameWindow, Omitted, Point } from './types';

const TRANSFORM_KEYS = [
  'transform',
  'translate',
  'width',
  'height',
  'left',
  'top',
];

/** True while a transform-like animation moves content outside the overlay layer. */
export function isTransitioning(doc: Document, layer: HTMLElement): boolean {
  return doc.getAnimations().some((animation) => {
    const effect = animation.effect as KeyframeEffect | null;
    const target = effect?.target ?? null;
    return (
      animation.playState === 'running' &&
      target !== layer &&
      !layer.contains(target) &&
      effect
        ?.getKeyframes()
        .some((frame) => TRANSFORM_KEYS.some((key) => key in frame))
    );
  });
}

export interface PainterOptions {
  doc: Document;
  win: FrameWindow;
  layer: HTMLElement;
  page: string;
  cells: Cell[];
  onSummary: (summary: { plotted: number; omitted: Omitted }) => void;
}

/** Draws once per frame, repainting only when the projected points or the summary change. */
export function createPainter(options: PainterOptions) {
  const { doc, win, layer, page, cells, onSummary } = options;
  let pending = 0;
  let stopped = false;
  let previousSummary = '';
  let previousPoints = '';

  const schedule = () => {
    if (!stopped && !pending) pending = win.requestAnimationFrame(draw);
  };

  const paint = (points: Point[]) => {
    const projected = JSON.stringify(points);
    if (projected === previousPoints) return;
    previousPoints = projected;
    renderHeatmapOverlay(doc, layer, points);
  };

  const summarize = (plotted: number, omitted: Omitted) => {
    const summary = { plotted, omitted };
    const key = JSON.stringify(summary);
    if (key === previousSummary) return;
    previousSummary = key;
    onSummary(summary);
  };

  function draw() {
    pending = 0;
    if (stopped) return;
    const result = matchHeatmapCells(cells, readPreview(doc, win, page), page);
    paint(result.points);
    // Transforms during a carousel transition change geometry without resizing.
    if (isTransitioning(doc, layer)) schedule();
    summarize(result.plotted, result.omitted);
  }

  const stop = () => {
    stopped = true;
    if (pending) win.cancelAnimationFrame(pending);
  };

  return { schedule, stop };
}
