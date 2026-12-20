import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  GRID_SIZE,
  validateHeatmapEvent,
} from '../../../shared/heatmap-contract';
import { keyboardEvent, NOW, POINTER_EVENT } from './fixture';

const options = { now: NOW };

test('pointer and position-less keyboard events have one canonical representation', () => {
  const validated = validateHeatmapEvent(POINTER_EVENT, options);
  assert.deepEqual(validated, POINTER_EVENT);
  assert.notEqual(validated, POINTER_EVENT);
  assert.deepEqual(
    validateHeatmapEvent(keyboardEvent(), options),
    keyboardEvent()
  );
  assert.throws(
    () => validateHeatmapEvent({ ...keyboardEvent(), x: 0 }, options),
    TypeError
  );
});

test('rejects unknown or mismatched dimensions and unsolicited data', () => {
  for (const change of [
    { page: '/private/' },
    { page: '/about' },
    { page: '/about/?q=private' },
    { page: '/contact/' },
    { target: 'unknown' },
    { layout: 'home-v2' },
    { version: 2 },
    { viewport: 'mobile' },
    { theme: 'system' },
    { kind: 'touch' },
    { state: 'x'.repeat(512) },
    { build: 'https://example.com' },
    { userId: 'visitor' },
    { url: 'https://example.com/?private=1' },
    { time: NOW - 86_400_001 },
    { time: NOW + 300_001 },
  ]) {
    assert.throws(
      () => validateHeatmapEvent({ ...POINTER_EVENT, ...change }, options),
      TypeError,
      JSON.stringify(change)
    );
  }
  for (const input of [
    null,
    [],
    'event',
    { ...POINTER_EVENT, state: { input: 'private' } },
  ]) {
    assert.throws(() => validateHeatmapEvent(input, options), TypeError);
  }
});

test('rejects missing, non-finite, fractional and out-of-range pointer coordinates', () => {
  for (const field of ['x', 'y', 'pageX', 'pageY']) {
    for (const value of [undefined, NaN, Infinity, -1, 0.5, 100_001]) {
      assert.throws(
        () =>
          validateHeatmapEvent({ ...POINTER_EVENT, [field]: value }, options),
        TypeError
      );
    }
  }
  assert.throws(
    () => validateHeatmapEvent({ ...POINTER_EVENT, x: GRID_SIZE }, options),
    TypeError
  );
  assert.equal(
    (
      validateHeatmapEvent({ ...POINTER_EVENT, pageY: 100_000 }, options) as {
        pageY: number;
      }
    ).pageY,
    100_000
  );
});
