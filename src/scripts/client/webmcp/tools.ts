import { education, experiences } from '../../../data/experience';
import { FOOTER_SOCIAL_LINKS } from '../../../data/footer-links';
import { NAV_LINKS, SITE_NAME, SITE_URL } from '../../../data/site-routes';
import {
  SITE_PATHS,
  executeTool,
  normalizePath,
  searchProjects,
  type ModelContextTool,
} from './helpers';
import { themeTools } from './themes';

const NO_INPUT_SCHEMA = { type: 'object', properties: {} };

const contentTools: ModelContextTool[] = [
  {
    name: 'navigate',
    title: 'Navigate',
    description:
      'Navigate to a page on dy.tsou.me. Valid paths: /, /about/, /experiences/, /projects/, /contact/.',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Site path to open, e.g. /projects/',
        },
      },
      required: ['path'],
    },
    execute: (input) =>
      executeTool(() => {
        const path = normalizePath(
          typeof input.path === 'string' ? input.path : ''
        );
        if (!path) {
          throw new Error(`Invalid path. Use one of: ${SITE_PATHS.join(', ')}`);
        }
        globalThis.location.assign(path);
        return { navigatedTo: path };
      }),
  },
  {
    name: 'get_site_info',
    title: 'Site info',
    description:
      'Get metadata about Dong-You Tsou personal site, including available pages and external links.',
    inputSchema: NO_INPUT_SCHEMA,
    annotations: { readOnlyHint: true },
    execute: () =>
      executeTool(() => ({
        name: SITE_NAME,
        url: SITE_URL,
        description:
          'Personal portfolio for Dong-You Tsou, a full-stack developer and NYCU CS student.',
        pages: SITE_PATHS,
        navigation: NAV_LINKS,
      })),
  },
  {
    name: 'search_projects',
    title: 'Search projects',
    description:
      'Search portfolio projects by title, description, technology, or tag.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Search text. Leave empty to list all matching projects.',
        },
        featuredOnly: {
          type: 'boolean',
          description: 'When true, return only featured projects.',
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: (input) =>
      executeTool(() => {
        const query = typeof input.query === 'string' ? input.query : '';
        const featuredOnly = input.featuredOnly === true;
        const results = searchProjects(query, featuredOnly);
        return { count: results.length, projects: results };
      }),
  },
  {
    name: 'get_experiences',
    title: 'Experiences',
    description:
      'Get work, leadership, research experience entries and education details.',
    inputSchema: NO_INPUT_SCHEMA,
    annotations: { readOnlyHint: true },
    execute: () => executeTool(() => ({ experiences, education })),
  },
  {
    name: 'get_contact_info',
    title: 'Contact info',
    description: 'Get contact links for email, GitHub, LinkedIn, and Telegram.',
    inputSchema: NO_INPUT_SCHEMA,
    annotations: { readOnlyHint: true },
    execute: () =>
      executeTool(() => ({
        email: 'contact@dy.tsou.me',
        social: FOOTER_SOCIAL_LINKS,
        resume: 'https://dy.tsou.me/resume',
        calendar: 'https://dy.tsou.me/cal',
      })),
  },
];

export const tools: ModelContextTool[] = [...contentTools, ...themeTools];
