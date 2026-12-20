import {
  defaultStates,
  expansionStates,
  freezeTarget,
  navigationStates,
  publicPaths,
} from './shared';

const NAV_PAGES = [
  ['home', 'Home'],
  ['about', 'About'],
  ['experiences', 'Experiences'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
  ['resume', 'Resume'],
] as const;

const FOOTER_LINKS = [
  ...NAV_PAGES,
  ['calendar', 'Calendar'],
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
  ['email', 'Email'],
  ['telegram', 'Telegram'],
] as const;

const HOME_LINKS = [
  ['projects', 'View my work'],
  ['contact', 'Get in touch'],
  ['resume', 'Resume'],
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
  ['email', 'Email'],
  ['telegram', 'Telegram'],
  ['calendar', 'Calendar'],
] as const;

/** Navigation, footer and home-page controls. */
export const chromeTargets = [
  ...NAV_PAGES.map(([key, label]) =>
    freezeTarget({
      id: `nav.${key}`,
      label: `Navigation: ${label}`,
      pages: publicPaths,
      states: navigationStates,
    })
  ),
  freezeTarget({
    id: 'nav.menu',
    label: 'Toggle mobile menu',
    pages: publicPaths,
    states: ['closed', 'open'],
  }),
  freezeTarget({
    id: 'nav.theme',
    label: 'Toggle theme',
    pages: publicPaths,
    states: defaultStates,
  }),
  ...FOOTER_LINKS.map(([key, label]) =>
    freezeTarget({
      id: `footer.${key}`,
      label: `Footer: ${label}`,
      pages: publicPaths,
      states: ['default', ...expansionStates],
    })
  ),
  ...HOME_LINKS.map(([key, label]) =>
    freezeTarget({
      id: `home.${key}`,
      label,
      pages: ['/'],
      states: defaultStates,
    })
  ),
  ...[
    ['quick-links', 'Quick links'],
    ['connect', 'Connect'],
  ].map(([key, label]) =>
    freezeTarget({
      id: `footer.${key}`,
      label: `Footer: toggle ${label}`,
      pages: publicPaths,
      states: expansionStates,
    })
  ),
];
