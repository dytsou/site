import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest } from '../../../functions/api/click-events';
import {
  HEATMAP_COLUMNS,
  HEATMAP_DATASET,
  toHeatmapDataPoint,
} from '../../../functions/_shared/heatmap-storage';
import { assertResponse, context, ORIGIN, pointer, request } from './fixture';

test('accepted pointer stores only the portable mapped dimensions exactly once', async () => {
  const event = pointer();
  const ctx = context(request(JSON.stringify(event)));
  await assertResponse(await onRequest(ctx), 204);

  assert.equal(HEATMAP_DATASET, 'site_click_events');
  assert.deepEqual(ctx.writes, [
    {
      indexes: ['/'],
      blobs: [
        'home.projects',
        'home-v1',
        'abcdef1234567',
        'narrow',
        'light',
        'default',
        'pointer',
      ],
      doubles: [1, event.time as number, 0, 15, 40, 200],
    },
  ]);
  assert.deepEqual(toHeatmapDataPoint(event as never), ctx.writes[0]);
  assert.equal(HEATMAP_COLUMNS.page, 'index1');
  assert.equal(HEATMAP_COLUMNS.target, 'blob1');
  assert.equal(HEATMAP_COLUMNS.kind, 'blob7');
  assert.equal(HEATMAP_COLUMNS.time, 'double2');
  assert.equal(HEATMAP_COLUMNS.pageY, 'double6');
});

test('keyboard events have sentinel spatial dimensions and production Pages origin passes', async () => {
  const { x: _x, y: _y, pageX: _pageX, pageY: _pageY, ...base } = pointer();
  const event = { ...base, kind: 'keyboard' };
  const ctx = context(
    request(JSON.stringify(event), {
      headers: {
        Origin: 'https://dy-tsou-me.pages.dev',
        'Content-Type': 'application/json; charset=utf-8',
      },
    })
  );
  await assertResponse(await onRequest(ctx), 204);
  assert.equal(ctx.writes.length, 1);
  assert.deepEqual(ctx.writes[0]?.doubles, [
    1,
    event.time as number,
    -1,
    -1,
    -1,
    -1,
  ]);
  assert.ok(ORIGIN.startsWith('https://'));
});
