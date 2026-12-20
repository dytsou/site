import { tools } from './tools';
import { getModelContext, normalizePath, type ModelContext } from './helpers';

async function registerTools(modelContext: ModelContext, signal: AbortSignal) {
  if (modelContext.registerTool) {
    await Promise.all(
      tools.map((tool) => modelContext.registerTool!(tool, { signal }))
    );
    return;
  }

  if (modelContext.provideContext) {
    await modelContext.provideContext({ tools });
  }
}

function initWebMcp() {
  const modelContext = getModelContext();
  if (!modelContext) return;

  const controller = new AbortController();
  window.addEventListener('pagehide', () => controller.abort(), {
    once: true,
  });

  void registerTools(modelContext, controller.signal).catch((error) => {
    console.error('WebMCP tool registration failed:', error);
  });
}

initWebMcp();

// ponytail: self-check — fails fast if tool wiring breaks at build/runtime
if (import.meta.env.DEV) {
  const names = new Set(tools.map((tool) => tool.name));
  console.assert(
    names.size === tools.length,
    'WebMCP tool names must be unique'
  );
  console.assert(
    normalizePath('/projects') === '/projects/',
    'WebMCP path normalization'
  );
}
