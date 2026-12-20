import { defaultStates, freezeTarget } from './shared';

const CONTACT_LINKS = [
  ['linkedin', 'LinkedIn'],
  ['github', 'GitHub'],
  ['email', 'Email'],
] as const;

export const contactTargets = CONTACT_LINKS.map(([key, label]) =>
  freezeTarget({
    id: `contact.${key}`,
    label: `Contact: ${label}`,
    pages: ['/contact/'],
    states: defaultStates,
  })
);
