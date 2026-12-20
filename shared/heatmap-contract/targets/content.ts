import { expansionStates, freezeTarget } from './shared';

const EXPERIENCE_ORGS = [
  ['line', 'LINE Taiwan'],
  ['software-quality', 'Software Quality Lab'],
  ['applied-computing', 'Applied Computing and Multimedia Lab'],
  ['sdc', 'NYCU Software Development Club'],
  ['sitcon', 'SITCON'],
] as const;

const EXPERIENCE_POSTS = [
  ['line.graduation', 'LINE graduation post'],
  ['line.speaker', 'LINE speaker post'],
  ['sdc.post', 'SDC post'],
  ['sitcon.post', 'SITCON post'],
] as const;

/** Expandable content on the About and Experiences pages. */
export const contentTargets = [
  freezeTarget({
    id: 'about.languages',
    label: 'Expand languages',
    pages: ['/about/'],
    states: expansionStates,
  }),
  freezeTarget({
    id: 'education.details',
    label: 'Expand education details',
    pages: ['/experiences/'],
    states: expansionStates,
  }),
  ...EXPERIENCE_ORGS.flatMap(([key, label]) => [
    freezeTarget({
      id: `experience.${key}.organization`,
      label: `${label}: organization`,
      pages: ['/experiences/'],
      states: expansionStates,
    }),
    freezeTarget({
      id: `experience.${key}.details`,
      label: `${label}: details`,
      pages: ['/experiences/'],
      states: expansionStates,
    }),
  ]),
  ...EXPERIENCE_POSTS.map(([key, label]) =>
    freezeTarget({
      id: `experience.${key}`,
      label,
      pages: ['/experiences/'],
      states: expansionStates,
    })
  ),
];
