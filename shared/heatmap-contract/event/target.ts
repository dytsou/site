import { VIEWPORT_BANDS } from '../constants';
import { HEATMAP_PROJECTS } from '../projects';
import type { HeatmapTarget, ViewportBand } from '../types';

function cardsPerSlide(viewport: ViewportBand): number {
  const band = VIEWPORT_BANDS.find((band) => band.id === viewport);
  if (!band) throw new TypeError('Invalid viewport band');
  return band.cardsPerSlide;
}

/** Slide index encoded in a state such as `slide-2.description-open.tags-closed`. */
function slideOf(state: string): number {
  return Number(state.split('.')[0]?.slice('slide-'.length));
}

/** A slide must exist, and a project or slide target must sit on the slide its card grouping gives. */
function isGroupingValid(
  target: HeatmapTarget,
  slide: number,
  cards: number
): boolean {
  const slides = Math.ceil(HEATMAP_PROJECTS.length / cards);
  if (slide >= slides) return false;
  if (target.slideIndex !== undefined && target.slideIndex >= slides)
    return false;
  return (
    target.projectIndex === undefined ||
    slide === Math.floor(target.projectIndex / cards)
  );
}

/** Checks a target's state against its registered states and the viewport's card grouping. */
export function validateTargetState(
  target: HeatmapTarget,
  state: string,
  viewport: ViewportBand
): void {
  if (!target.states.includes(state))
    throw new TypeError('Invalid target state');
  if (target.projectIndex === undefined && !target.carousel) return;
  const cards = cardsPerSlide(viewport);
  if (!isGroupingValid(target, slideOf(state), cards))
    throw new TypeError('Target state does not match viewport grouping');
}
