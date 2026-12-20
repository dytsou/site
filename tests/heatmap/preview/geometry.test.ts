import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  matchHeatmapCells,
  renderHeatmapOverlay,
} from '../../../src/components/insights/preview';
import { cell, current } from './fixture';

type Overlay = Parameters<typeof renderHeatmapOverlay>;

test('target-local 16×16 points match authored layout, viewport, theme and nearest state', () => {
  const result = matchHeatmapCells([cell], current, '/');
  assert.equal(result.points.length, 1);
  assert.equal(result.points[0]?.left, 95);
  assert.equal(result.points[0]?.top, 42.5);
  assert.equal(result.plotted, 12);

  // A new build with the same authored layout remains geometrically compatible.
  assert.equal(
    matchHeatmapCells([{ ...cell, build: 'bbbbbbb' }], current, '/').plotted,
    12
  );
  const combined = matchHeatmapCells(
    [cell, { ...cell, build: 'bbbbbbb', count: 8 }],
    current,
    '/'
  );
  assert.equal(combined.points.length, 1);
  assert.equal(combined.points[0]?.count, 20);
});

test('stale layout, viewport, theme and state never plot', () => {
  for (const [change, reason] of [
    [{ layout: 'home-v0' }, 'layout'],
    [{ viewport: 'wide' }, 'viewport'],
    [{ theme: 'dark' }, 'theme'],
    [{ state: 'expanded' }, 'state'],
  ] as const) {
    const result = matchHeatmapCells([{ ...cell, ...change }], current, '/');
    assert.equal(result.points.length, 0);
    assert.equal(result.omitted[reason], 12);
  }
});

test('absent, hidden and wrong-grouping targets never plot, and other pages do not match', () => {
  for (const [targets, reason] of [
    [[], 'target'],
    [[{ ...current.targets[0], visible: false }], 'hidden'],
    [[{ ...current.targets[0], cardsMatch: false }], 'viewport'],
  ] as const) {
    const result = matchHeatmapCells(
      [cell],
      { ...current, targets: [...targets] },
      '/'
    );
    assert.equal(result.points.length, 0);
    assert.equal(result.omitted[reason], 12);
  }
  assert.equal(
    matchHeatmapCells([cell], { ...current, page: '/about/' }, '/').omitted
      .layout,
    12
  );
});

test('duplicate targets select the visible matching state and clipped points stay hidden', () => {
  const hidden = { ...current.targets[0], visible: false };
  const duplicated = matchHeatmapCells(
    [cell],
    { ...current, targets: [hidden, current.targets[0]] },
    '/'
  );
  assert.equal(duplicated.plotted, 12);

  const clipped = {
    ...current.targets[0],
    clip: { left: 0, top: 0, right: 80, bottom: 800 },
  };
  assert.equal(
    matchHeatmapCells([cell], { ...current, targets: [clipped] }, '/').omitted
      .hidden,
    12
  );
});

test('real overlay renderer has no pointer interception, weights points and clears stale nodes', () => {
  const node = () => ({
    style: {} as Record<string, string>,
    dataset: {} as Record<string, string>,
    setAttribute() {},
  });
  const doc = { createElement: node } as unknown as Overlay[0];
  const layer = {
    style: {} as Record<string, string>,
    children: [] as ReturnType<typeof node>[],
    replaceChildren(...children: ReturnType<typeof node>[]) {
      this.children = children;
    },
  };
  const result = matchHeatmapCells([cell], current, '/');

  renderHeatmapOverlay(doc, layer as unknown as Overlay[1], result.points);
  assert.equal(layer.style.pointerEvents, 'none');
  assert.equal(layer.children.length, 1);
  assert.equal(layer.children[0]?.style.left, '95px');
  assert.equal(layer.children[0]?.dataset.heatmapCount, '12');

  renderHeatmapOverlay(doc, layer as unknown as Overlay[1], []);
  assert.equal(layer.children.length, 0);
});
