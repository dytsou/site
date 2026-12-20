import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  GRID_SIZE,
  getViewportBand,
  quantizeTargetPoint,
  validateHeatmapEvent,
} from '../../../shared/heatmap-contract';
import { NOW, POINTER_EVENT } from './fixture';

const options = { now: NOW };

test('grid assigns edges deterministically and rejects points outside the target', () => {
  assert.equal(GRID_SIZE, 16);
  assert.deepEqual(quantizeTargetPoint(0, 0), { x: 0, y: 0 });
  assert.deepEqual(quantizeTargetPoint(1, 1), { x: 15, y: 15 });
  assert.deepEqual(quantizeTargetPoint(0.5, 0.5), { x: 8, y: 8 });
  assert.deepEqual(quantizeTargetPoint(1 / 16, 15 / 16), { x: 1, y: 15 });
  for (const value of [-0.001, 1.001, NaN, Infinity]) {
    assert.throws(() => quantizeTargetPoint(value, 0), TypeError);
    assert.throws(() => quantizeTargetPoint(0, value), TypeError);
  }
});

test('viewport bands match carousel grouping at exact responsive boundaries', () => {
  for (const [width, band] of [
    [1, 'narrow'],
    [639, 'narrow'],
    [640, 'medium'],
    [1023, 'medium'],
    [1024, 'wide'],
    [1439, 'wide'],
    [1440, 'extra-wide'],
    [3000, 'extra-wide'],
  ] as const) {
    assert.equal(getViewportBand(width), band);
  }
  for (const width of [0, -1, NaN, Infinity])
    assert.throws(() => getViewportBand(width), TypeError);
});

const PROJECT_EVENT = {
  ...POINTER_EVENT,
  page: '/projects/',
  target: 'project.vaehor.github',
  layout: 'projects-v1',
  state: 'slide-4.description-closed.tags-closed',
};

test('project state accepts the slide that the viewport grouping renders', () => {
  assert.ok(validateHeatmapEvent(PROJECT_EVENT, options));
  assert.ok(
    validateHeatmapEvent(
      {
        ...PROJECT_EVENT,
        viewport: 'medium',
        state: 'slide-2.description-open.tags-closed',
      },
      options
    )
  );
  assert.ok(
    validateHeatmapEvent(
      {
        ...PROJECT_EVENT,
        viewport: 'extra-wide',
        state: 'slide-1.description-closed.tags-open',
      },
      options
    )
  );
});

test('project state rejects slides that do not exist at the viewport grouping', () => {
  assert.throws(
    () => validateHeatmapEvent({ ...PROJECT_EVENT, viewport: 'wide' }, options),
    TypeError
  );
  assert.throws(
    () =>
      validateHeatmapEvent(
        {
          ...PROJECT_EVENT,
          target: 'carousel.next',
          viewport: 'extra-wide',
          state: 'slide-4',
        },
        options
      ),
    TypeError
  );
  assert.ok(
    validateHeatmapEvent(
      {
        ...PROJECT_EVENT,
        target: 'carousel.next',
        viewport: 'extra-wide',
        state: 'slide-1',
      },
      options
    )
  );
});
