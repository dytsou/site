import { PROJECTS_CONTENTS } from '../../../components/contents/Projects.generated';
import { SITE_ROUTES } from '../../../data/site-routes';

export type Theme = 'light' | 'dark';

export type ModelContextTool = {
  name: string;
  title?: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};

export type ModelContext = {
  registerTool?: (
    tool: ModelContextTool,
    options?: { signal?: AbortSignal }
  ) => Promise<void>;
  provideContext?: (context: { tools: ModelContextTool[] }) => Promise<void>;
};

export const SITE_PATHS = SITE_ROUTES.map((route) =>
  route.path === '/' ? '/' : `${route.path}/`
);
const SITE_PATH_SET = new Set(SITE_PATHS);

export function getModelContext(): ModelContext | undefined {
  const doc = document as Document & { modelContext?: ModelContext };
  const nav = navigator as Navigator & { modelContext?: ModelContext };
  return doc.modelContext ?? nav.modelContext;
}

export function readTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);
  localStorage.setItem('theme', theme);
}

// Preserve async-handler rejection behavior without async wrappers on sync work.
export function executeTool<T>(operation: () => T): Promise<T> {
  try {
    return Promise.resolve(operation());
  } catch (error) {
    return Promise.reject(error);
  }
}

export function normalizePath(path: string): string | null {
  const trimmed = path.trim();
  if (trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const normalized = withLeading.endsWith('/')
    ? withLeading
    : `${withLeading}/`;
  return SITE_PATH_SET.has(normalized) ? normalized : null;
}

export function searchProjects(query: string, featuredOnly = false) {
  const needle = query.trim().toLowerCase();
  return PROJECTS_CONTENTS.filter((project) => {
    if (featuredOnly && !project.featured) return false;
    if (!needle) return true;
    const haystack = [
      project.title,
      project.description,
      ...(project.technologies ?? []),
      ...(project.tags ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  }).map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    technologies: project.technologies,
    tags: project.tags,
    github_url: project.github_url,
    featured: project.featured,
  }));
}
