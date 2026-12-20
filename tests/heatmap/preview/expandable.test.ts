import assert from 'node:assert/strict';
import { test } from 'node:test';

// A script module without exports: the variable specifier keeps the import untyped.
const EXPANDABLE_MODULE = '../../../src/scripts/client/expandable.ts';

type Click = (event: { preventDefault(): void }) => void;

interface FakeRoot {
  dataset: Record<string, string>;
  classList: {
    contains(name: string): boolean;
    toggle(name: string, enabled?: boolean): unknown;
    [Symbol.iterator](): Iterator<string>;
  };
  hasAttribute(): boolean;
  querySelector(selector: string): unknown;
}

function createExpandable(classes: Set<string>) {
  let click: Click | undefined;
  const toggle = {
    dataset: {},
    setAttribute() {},
    addEventListener: (name: string, fn: Click) => {
      if (name === 'click') click = fn;
    },
  };
  const root: FakeRoot = {
    dataset: { heatmapState: 'collapsed' },
    classList: {
      [Symbol.iterator]: () => classes.values(),
      contains: (name) => classes.has(name),
      toggle: (name, enabled) =>
        enabled ? classes.add(name) : classes.delete(name),
    },
    hasAttribute: () => true,
    querySelector: (selector) =>
      selector === '[data-expandable-toggle]' ? toggle : null,
  };
  return { root, press: () => click?.({ preventDefault() {} }) };
}

test('mobile expansion can collapse again and repeat while preserving authored state', async () => {
  const { root, press } = createExpandable(new Set(['test-collapsed']));
  const originalDocument = globalThis.document;
  const originalMedia = globalThis.matchMedia;
  globalThis.document = {
    readyState: 'complete',
    querySelectorAll: () => [root],
  } as unknown as Document;
  globalThis.matchMedia = () =>
    ({ matches: true, addEventListener() {} }) as unknown as MediaQueryList;
  try {
    await import(EXPANDABLE_MODULE);
    press();
    assert.equal(root.dataset.heatmapState, 'expanded');
    press();
    assert.equal(root.dataset.heatmapState, 'collapsed');
    press();
    assert.equal(root.dataset.heatmapState, 'expanded');
  } finally {
    globalThis.document = originalDocument;
    globalThis.matchMedia = originalMedia;
  }
});
