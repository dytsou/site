import {
  getHeatmapTarget,
  getViewportBand,
  VIEWPORT_BANDS,
} from '../../../../../shared/heatmap-contract';
import type { Context, TargetInfo } from '../types';
import { measurer, scanAncestors, type Measure } from './measure';

/** A target is visible when it is registered, has area, is not hidden, and no ancestor hides it. */
function isVisibleTarget(
  element: HTMLElement,
  registered: boolean,
  measure: Measure,
  ancestorsVisible: boolean
): boolean {
  const { bounds } = measure(element);
  return (
    registered &&
    bounds.width > 0 &&
    bounds.height > 0 &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    ancestorsVisible
  );
}

/** Carousel and project targets only match when the rendered card grouping equals the band's cards. */
function cardsMatchFor(
  element: HTMLElement,
  registered: boolean,
  carouselLike: boolean,
  cards: number
): boolean {
  if (!carouselLike) return true;
  const rendered = element.closest<HTMLElement>('[data-heatmap-cards]')?.dataset
    .heatmapCards;
  return Number(rendered) === cards && registered;
}

function readTarget(
  element: HTMLElement,
  win: Window,
  page: string,
  cards: number,
  measure: Measure
): TargetInfo {
  const target = element.dataset.heatmapTarget ?? '';
  const registered = getHeatmapTarget(page, target);
  const ancestors = scanAncestors(
    element,
    measure,
    win.innerWidth,
    win.innerHeight
  );
  const carouselLike =
    Boolean(registered?.carousel) || registered?.projectIndex !== undefined;
  return {
    target,
    rect: measure(element).bounds,
    clip: ancestors.clip,
    visible: isVisibleTarget(
      element,
      Boolean(registered),
      measure,
      ancestors.visible
    ),
    state:
      element.closest<HTMLElement>('[data-heatmap-state]')?.dataset
        .heatmapState ?? 'default',
    cardsMatch:
      !carouselLike ||
      cardsMatchFor(element, Boolean(registered), carouselLike, cards),
  };
}

/** Reads the iframe DOM: viewport band, layout identity, and every registered target's geometry. */
export function readPreview(doc: Document, win: Window, page: string): Context {
  const viewport = getViewportBand(win.innerWidth);
  const cards =
    VIEWPORT_BANDS.find((band) => band.id === viewport)?.cardsPerSlide ?? 1;
  const root = doc.documentElement;
  const measure = measurer(win);
  const targets = [
    ...doc.querySelectorAll<HTMLElement>('[data-heatmap-target]'),
  ].map((element) => readTarget(element, win, page, cards, measure));
  return {
    page: root.dataset.heatmapPage ?? '',
    layout: root.dataset.heatmapLayout ?? '',
    viewport,
    theme: root.classList.contains('dark') ? 'dark' : 'light',
    targets,
  };
}
