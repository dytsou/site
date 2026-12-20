import {
  applyTheme,
  executeTool,
  readTheme,
  type ModelContextTool,
} from './helpers';

export const themeTools: ModelContextTool[] = [
  {
    name: 'get_theme',
    title: 'Get theme',
    description: 'Get the current color theme for the site.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => executeTool(() => ({ theme: readTheme() })),
  },
  {
    name: 'set_theme',
    title: 'Set theme',
    description: 'Switch the site between light and dark color themes.',
    inputSchema: {
      type: 'object',
      properties: {
        theme: {
          type: 'string',
          enum: ['light', 'dark'],
          description: 'Theme to apply.',
        },
      },
      required: ['theme'],
    },
    execute: (input) =>
      executeTool(() => {
        const theme = input.theme === 'dark' ? 'dark' : 'light';
        applyTheme(theme);
        return { theme };
      }),
  },
];
