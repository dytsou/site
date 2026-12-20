import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateHeatmapEvent } from '../../../shared/heatmap-contract';
import { buildFor, createFixture, NOW } from './fixture';

test('nested trusted pointer activation yields only bounded contract fields', () => {
  const f = createFixture();
  const event = buildFor(f);
  assert.deepEqual(event, {
    version: 1,
    page: '/',
    target: 'home.projects',
    layout: 'home-v1',
    build: 'abcdef1234567',
    viewport: 'narrow',
    theme: 'light',
    state: 'default',
    kind: 'pointer',
    time: NOW,
    x: 8,
    y: 8,
    pageX: 61,
    pageY: 400,
  });
  assert.deepEqual(validateHeatmapEvent(event, { now: NOW }), event);
});

test('native keyboard click is target-only and does not send spatial coordinates', () => {
  const f = createFixture();
  const event = buildFor(f, { ...f.click, detail: 0 });
  assert.equal(event?.kind, 'keyboard');
  assert.deepEqual(
    Object.keys(event ?? {}).filter((key) =>
      ['x', 'y', 'pageX', 'pageY'].includes(key)
    ),
    []
  );
  assert.deepEqual(validateHeatmapEvent(event, { now: NOW }), event);
});

test('scripted, unknown, non-control, disabled, inactive activations are skipped', () => {
  const f = createFixture();
  assert.equal(buildFor(f, { ...f.click, isTrusted: false }), null);
  assert.equal(buildFor(f, { ...f.click, button: 2 }), null);
  f.control.dataset.heatmapTarget = 'arbitrary.text';
  assert.equal(buildFor(f), null);
  f.control.dataset.heatmapTarget = 'home.projects';
  f.control.tagName = 'DIV';
  assert.equal(buildFor(f), null);
  f.control.tagName = 'BUTTON';
  f.control.disabled = true;
  assert.equal(buildFor(f), null);
  f.control.disabled = false;
  f.control.attributes.inert = true;
  assert.equal(buildFor(f), null);
});

test('malformed coordinates and unknown build identifiers are skipped', () => {
  const f = createFixture();
  for (const change of [
    { clientX: NaN },
    { clientX: -1 },
    { pageY: 100001 },
    { pageX: -1 },
  ]) {
    assert.equal(buildFor(f, { ...f.click, ...change }), null);
  }
  f.root.dataset.heatmapBuild = 'not-a-build';
  assert.equal(buildFor(f), null);
});
