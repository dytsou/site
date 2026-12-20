import { getHeatmapPage } from '../../../../shared/heatmap-contract';
import { installPreviewNavigation, isPreviewLocation } from './navigation';
import { createPainter, type PainterOptions } from './painter';
import { observeFrame } from './observe';
import type { Cell, FrameWindow } from './types';

/** The iframe document and window, or a throw when the frame is not a same-origin preview of `page`. */
function previewFrame(
  frame: HTMLIFrameElement,
  page: string
): { doc: Document; win: FrameWindow } {
  const doc = frame.contentDocument;
  const win = frame.contentWindow as FrameWindow | null;
  if (
    !getHeatmapPage(page) ||
    !doc ||
    !win ||
    win.location.origin !== globalThis.location.origin ||
    win.location.pathname !== page ||
    !isPreviewLocation(win)
  )
    throw new Error('Preview unavailable');
  return { doc, win };
}

function createLayer(doc: Document): HTMLDivElement {
  const layer = doc.createElement('div');
  layer.dataset.heatmapOverlay = '';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    overflow: 'hidden',
    zIndex: '2147483646',
    pointerEvents: 'none',
  });
  doc.body.append(layer);
  return layer;
}

/** Observe the actual iframe DOM and redraw once per frame. Overlay mutations never feed the observer. */
export function attachHeatmapPreview(
  frame: HTMLIFrameElement,
  page: string,
  cells: Cell[],
  onSummary: PainterOptions['onSummary']
): () => void {
  const { doc, win } = previewFrame(frame, page);
  const layer = createLayer(doc);
  const painter = createPainter({ doc, win, layer, page, cells, onSummary });
  const disconnect = observeFrame(doc, win, layer, painter.schedule);
  const removeNavigation = installPreviewNavigation(doc, win);
  painter.schedule();
  return () => {
    painter.stop();
    disconnect();
    removeNavigation();
    layer.remove();
  };
}
