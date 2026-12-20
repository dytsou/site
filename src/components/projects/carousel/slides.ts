import type { Project } from '../../../types/projects';
import { VIEWPORT_BANDS } from '../../../../shared/heatmap-contract';

export function cardsPerSlideForWidth(width: number): number {
  return (
    VIEWPORT_BANDS.findLast((band) => width >= band.minWidth)?.cardsPerSlide ??
    1
  );
}

/** Splits projects into slides of `cardsPerSlide` cards each, preserving order. */
export function groupSlides(
  projects: Project[],
  cardsPerSlide: number
): Project[][] {
  const groups: Project[][] = [];
  for (let i = 0; i < projects.length; i += cardsPerSlide) {
    groups.push(projects.slice(i, i + cardsPerSlide));
  }
  return groups;
}

/** Target slide for a navigation key, or null when the key is not a carousel key. */
export function slideForKey(
  key: string,
  current: number,
  count: number
): number | null {
  switch (key) {
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'ArrowRight':
      return (current + 1) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
