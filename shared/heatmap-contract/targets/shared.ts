import { HEATMAP_PAGES } from '../constants';
import { HEATMAP_PROJECTS } from '../projects';
import type { HeatmapTarget } from '../types';

export const publicPaths = Object.freeze(HEATMAP_PAGES.map(({ path }) => path));
export const defaultStates = Object.freeze(['default']);
export const expansionStates = Object.freeze(['collapsed', 'expanded']);
export const navigationStates = Object.freeze([
  'default',
  'desktop',
  'mobile-open',
]);
export const carouselStates = Object.freeze(
  HEATMAP_PROJECTS.map((_, index) => `slide-${index}`)
);
export const projectStates = Object.freeze(
  carouselStates.flatMap((slide) =>
    ['closed', 'open'].flatMap((description) =>
      ['closed', 'open'].map(
        (tags) => `${slide}.description-${description}.tags-${tags}`
      )
    )
  )
);

export function freezeTarget(target: HeatmapTarget): Readonly<HeatmapTarget> {
  return Object.freeze({
    ...target,
    pages: Object.freeze([...target.pages]),
    states: Object.freeze([...target.states]),
  });
}
