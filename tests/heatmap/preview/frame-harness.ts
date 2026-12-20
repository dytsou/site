import {
  createNode,
  createObservers,
  type HarnessState,
  type Layer,
} from './frame-nodes';

const RECT = {
  left: 10,
  top: 20,
  right: 170,
  bottom: 100,
  width: 160,
  height: 80,
};
const FRAME_RECT = {
  left: 0,
  top: 0,
  right: 390,
  bottom: 800,
  width: 390,
  height: 800,
};

function createFrameDocument(
  root: unknown,
  target: unknown,
  state: HarnessState
) {
  return {
    documentElement: root,
    body: { append: (element: Layer) => (state.layer = element) },
    createElement: createNode,
    querySelectorAll: () => [target],
    getAnimations: () => [],
    addEventListener() {},
    removeEventListener() {},
  };
}

function createFrameWindow(
  callbacks: Map<number, () => void>,
  listeners: Map<string, () => void>,
  state: HarnessState
) {
  return {
    location: {
      origin: 'https://example.com',
      pathname: '/',
      search: '?heatmap-preview=1',
    },
    innerWidth: 390,
    innerHeight: 800,
    getComputedStyle: () => ({
      opacity: '1',
      display: 'block',
      visibility: 'visible',
      overflowX: 'visible',
      overflowY: 'visible',
    }),
    requestAnimationFrame: (fn: () => void) => {
      callbacks.set(++state.frameId, fn);
      return state.frameId;
    },
    cancelAnimationFrame: (id: number) => callbacks.delete(id),
    addEventListener: (name: string, fn: () => void) => listeners.set(name, fn),
    removeEventListener: (name: string) => listeners.delete(name),
    ...createObservers(state),
  };
}

export function createFrameHarness() {
  const callbacks = new Map<number, () => void>();
  const listeners = new Map<string, () => void>();
  const state: HarnessState = {
    mutation: undefined,
    disconnected: 0,
    layer: undefined,
    frameId: 0,
  };

  const root = {
    dataset: { heatmapPage: '/', heatmapLayout: 'home-v1' },
    classList: { contains: () => false },
    parentElement: null,
    getBoundingClientRect: () => FRAME_RECT,
  };
  const target = {
    dataset: { heatmapTarget: 'home.projects' },
    parentElement: root,
    getBoundingClientRect: () => RECT,
    closest: () => null,
  };

  return {
    doc: createFrameDocument(root, target, state),
    win: createFrameWindow(callbacks, listeners, state),
    target,
    callbacks,
    scroll: () => listeners.get('scroll')?.(),
    mutate: (records: unknown[]) => state.mutation?.(records),
    disconnected: () => state.disconnected,
    layer: () => state.layer,
  };
}
