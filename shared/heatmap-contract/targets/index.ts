import type { HeatmapTarget } from '../types';
import { chromeTargets } from './chrome';
import { contactTargets } from './contact';
import { contentTargets } from './content';
import { projectTargets } from './projects';

/** Order is part of the contract: chrome, content, projects, then contact. */
export const HEATMAP_TARGETS: readonly Readonly<HeatmapTarget>[] =
  Object.freeze([
    ...chromeTargets,
    ...contentTargets,
    ...projectTargets,
    ...contactTargets,
  ]);
