import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attachHeatmapPreview } from '../../../src/components/insights/preview';
import { cell } from './fixture';
import { createFrameHarness } from './frame-harness';

test('iframe adapter reads real target metadata, batches observations and ignores its own overlay mutations', () => {
  const harness = createFrameHarness();
  const originalLocation = globalThis.location;
  globalThis.location = { origin: 'https://example.com' } as Location;
  const summaries: { plotted: number }[] = [];
  try {
    const cleanup = attachHeatmapPreview(
      { contentDocument: harness.doc, contentWindow: harness.win } as never,
      '/',
      [cell] as never,
      (value) => summaries.push(value as { plotted: number })
    );
    assert.equal(harness.callbacks.size, 1);
    const draw = [...harness.callbacks.values()][0];
    harness.callbacks.clear();
    draw?.();
    assert.equal(
      (harness.layer() as { children: unknown[] }).children.length,
      1
    );
    assert.equal(summaries.at(-1)?.plotted, 12);

    harness.mutate([{ target: harness.layer() }]);
    assert.equal(harness.callbacks.size, 0);
    harness.mutate([{ target: harness.target }]);
    harness.scroll();
    assert.equal(harness.callbacks.size, 1);

    cleanup();
    assert.equal(harness.disconnected(), 2);
    assert.equal((harness.layer() as { removed?: boolean }).removed, true);
    assert.equal(harness.callbacks.size, 0);
  } finally {
    globalThis.location = originalLocation;
  }
});
