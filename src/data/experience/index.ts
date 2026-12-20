import { leadershipExperiences } from './leadership';
import { researchExperiences } from './research';
import { workExperiences } from './work';

export type { EducationEntry, ExperienceEntry, ExperiencePost } from './types';
export { education } from './education';

/** Display order: work, research, then leadership. */
export const experiences = [
  ...workExperiences,
  ...researchExperiences,
  ...leadershipExperiences,
];
