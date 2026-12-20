import {
  VIEWPORT_BANDS,
  getHeatmapPage,
  getHeatmapTarget,
  getViewportBand,
  type HeatmapTarget,
  type ViewportBand,
} from '../../../../shared/heatmap-contract';

export interface ClickContext {
  pagePath: string;
  target: HTMLElement;
  viewport: ViewportBand;
  registered: Readonly<HeatmapTarget>;
}

function collectionPage(doc: Document, win: Window) {
  if (
    new URLSearchParams(win.location.search)
      .getAll('heatmap-preview')
      .includes('1')
  )
    return null;
  const page = getHeatmapPage(win.location.pathname);
  return page?.path === doc.documentElement.dataset.heatmapPage ? page : null;
}

/** The rendered control a click lands on, if it is a live, enabled link or button. */
function clickTarget(activation: MouseEvent): HTMLElement | null {
  const origin = activation.target as Element | null;
  const target = origin?.closest?.(
    '[data-heatmap-target]'
  ) as HTMLElement | null;
  if (
    !target?.matches('a[href], button') ||
    (target as HTMLButtonElement).disabled ||
    target.getAttribute('aria-disabled') === 'true' ||
    target.closest('[inert], [hidden], [aria-hidden="true"]')
  )
    return null;
  return target;
}

/** Carousel and project targets only count when the rendered card grouping matches the viewport. */
function groupingMatches(
  registered: Readonly<HeatmapTarget>,
  target: HTMLElement,
  viewport: ViewportBand
): boolean {
  if (!registered.carousel && registered.projectIndex === undefined)
    return true;
  const renderedCards = Number(
    (target.closest('[data-heatmap-cards]') as HTMLElement | null)?.dataset
      .heatmapCards
  );
  return (
    renderedCards ===
    VIEWPORT_BANDS.find((band) => band.id === viewport)?.cardsPerSlide
  );
}

function isPrimaryTrustedClick(activation: MouseEvent): boolean {
  return activation.isTrusted && activation.button === 0;
}

/** Resolves a click to a registered, rendered target on the collected page, or null. */
export function resolveClick(
  activation: MouseEvent,
  doc: Document,
  win: Window
): ClickContext | null {
  const page = collectionPage(doc, win);
  if (!page || !isPrimaryTrustedClick(activation)) return null;
  const target = clickTarget(activation);
  if (!target) return null;
  const registered = getHeatmapTarget(
    page.path,
    target.dataset.heatmapTarget ?? ''
  );
  const viewport = getViewportBand(win.innerWidth);
  if (!registered || !groupingMatches(registered, target, viewport))
    return null;
  return { pagePath: page.path, target, viewport, registered };
}

export function collectionEnabled(doc: Document, win: Window): boolean {
  return collectionPage(doc, win) !== null;
}
