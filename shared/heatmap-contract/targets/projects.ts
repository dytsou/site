import { HEATMAP_PROJECTS } from '../projects';
import {
  carouselStates,
  defaultStates,
  freezeTarget,
  projectStates,
} from './shared';

const PROJECT_ACTIONS = [
  ['github', 'GitHub repository'],
  ['description', 'Toggle description'],
  ['tags', 'Toggle tags'],
] as const;

/** Project cards and the carousel, whose state encodes slide and card grouping. */
export const projectTargets = [
  ...HEATMAP_PROJECTS.flatMap((project, projectIndex) =>
    PROJECT_ACTIONS.map(([action, label]) =>
      freezeTarget({
        id: `project.${project.key}.${action}`,
        label: `${project.label}: ${label}`,
        pages: ['/projects/'],
        states: projectStates,
        projectIndex,
      })
    )
  ),
  ...['previous', 'next'].map((action) =>
    freezeTarget({
      id: `carousel.${action}`,
      label: `Carousel: ${action}`,
      pages: ['/projects/'],
      states: carouselStates,
      carousel: true,
    })
  ),
  ...HEATMAP_PROJECTS.map((_, slideIndex) =>
    freezeTarget({
      id: `carousel.slide-${slideIndex}`,
      label: `Carousel: slide ${slideIndex + 1}`,
      pages: ['/projects/'],
      states: carouselStates,
      carousel: true,
      slideIndex,
    })
  ),
  freezeTarget({
    id: 'projects.github',
    label: 'View GitHub profile',
    pages: ['/projects/'],
    states: defaultStates,
  }),
];
