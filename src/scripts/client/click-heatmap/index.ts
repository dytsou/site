import {
  HEATMAP_VERSION,
  MAX_EVENT_BYTES,
  MAX_PAGE_COORDINATE,
  quantizeTargetPoint,
  validateHeatmapEvent,
  type HeatmapEvent,
  type ViewportBand,
} from '../../../../shared/heatmap-contract';
import { collectionEnabled, resolveClick } from './target';

function basePayload(
  doc: Document,
  pagePath: string,
  target: HTMLElement,
  viewport: ViewportBand,
  now: number
) {
  const state =
    (target.closest('[data-heatmap-state]') as HTMLElement | null)?.dataset
      .heatmapState ?? 'default';
  return {
    version: HEATMAP_VERSION,
    page: pagePath,
    target: target.dataset.heatmapTarget ?? '',
    layout: doc.documentElement.dataset.heatmapLayout,
    build: doc.documentElement.dataset.heatmapBuild,
    viewport,
    theme: doc.documentElement.classList.contains('dark') ? 'dark' : 'light',
    state,
    time: now,
  };
}

function pageCoordinatesValid(activation: MouseEvent): boolean {
  return [activation.pageX, activation.pageY].every(
    (coordinate) =>
      Number.isFinite(coordinate) &&
      coordinate >= 0 &&
      coordinate <= MAX_PAGE_COORDINATE
  );
}

function pointerEvent(
  activation: MouseEvent,
  target: HTMLElement,
  base: ReturnType<typeof basePayload>,
  now: number
): HeatmapEvent | null {
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || !pageCoordinatesValid(activation))
    return null;
  const point = quantizeTargetPoint(
    (activation.clientX - rect.left) / rect.width,
    (activation.clientY - rect.top) / rect.height
  );
  return validateHeatmapEvent(
    {
      ...base,
      kind: 'pointer',
      ...point,
      pageX: Math.round(activation.pageX),
      pageY: Math.round(activation.pageY),
    },
    { now }
  );
}

/** Read authored metadata at capture time, before any click handler changes it. */
export function buildHeatmapEvent(
  activation: MouseEvent,
  doc: Document,
  win: Window,
  now = Date.now()
): HeatmapEvent | null {
  try {
    const click = resolveClick(activation, doc, win);
    if (!click) return null;
    const base = basePayload(
      doc,
      click.pagePath,
      click.target,
      click.viewport,
      now
    );
    if (activation.detail === 0)
      return validateHeatmapEvent({ ...base, kind: 'keyboard' }, { now });
    return pointerEvent(activation, click.target, base, now);
  } catch {
    return null;
  }
}

/** One native click covers pointer and Enter/Space activation without dedup IDs. */
export function installHeatmapCollector(doc: Document, win: Window) {
  if (!collectionEnabled(doc, win)) return () => {};
  const onClick = (activation: MouseEvent) => {
    const event = buildHeatmapEvent(activation, doc, win);
    if (!event) return;
    try {
      const body = JSON.stringify(event);
      if (new TextEncoder().encode(body).byteLength > MAX_EVENT_BYTES) return;
      void win
        .fetch('/api/click-events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          credentials: 'omit',
          keepalive: true,
        })
        .catch(() => {});
    } catch {
      // Collection must never interrupt the visitor's original action.
    }
  };
  doc.addEventListener('click', onClick, { capture: true, passive: true });
  return () => doc.removeEventListener('click', onClick, { capture: true });
}

if (typeof document !== 'undefined' && typeof window !== 'undefined')
  installHeatmapCollector(document, window);
