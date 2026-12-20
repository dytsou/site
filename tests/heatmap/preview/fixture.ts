export const cell = {
  target: 'home.projects',
  layout: 'home-v1',
  build: 'abcdef1',
  viewport: 'narrow',
  theme: 'light',
  state: 'default',
  x: 8,
  y: 4,
  count: 12,
};

export const current = {
  page: '/',
  layout: 'home-v1',
  viewport: 'narrow',
  theme: 'light',
  targets: [
    {
      target: 'home.projects',
      state: 'default',
      visible: true,
      cardsMatch: true,
      rect: { left: 10, top: 20, width: 160, height: 80 },
      clip: { left: 0, top: 0, right: 390, bottom: 800 },
    },
  ],
};

export const overview = { mode: 'overview', range: '7d', viewport: 'all' };
export const page = {
  mode: 'page',
  page: '/',
  range: '30d',
  viewport: 'narrow',
};

export interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
}

export function deferred<T = unknown>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((next) => {
    resolve = next;
  });
  return { promise, resolve };
}

/** A successful report response whose total decides between `ready` and `empty`. */
export function response(filters: object, total: number) {
  return {
    ok: true,
    json: () =>
      Promise.resolve({
        status: total ? 'ready' : 'empty',
        filters,
        total,
        sampled: false,
        pages: [],
        targets: [],
        cells: [],
        days: [],
        window: { start: '2026-10-01', end: '2026-10-04', days: 7 },
        pageViews: { status: 'unavailable' },
      }),
  };
}

export type Published = {
  status: string;
  report?: { total: number };
  filters?: unknown;
};
