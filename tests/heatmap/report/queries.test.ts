import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENV, FILTERS, type Filters, NOW } from './fixture';
import { buildQueries } from './fixture';

test('queries are fixed, UTC bounded, sample weighted and have overflow sentinel limits', () => {
  const queries = buildQueries(FILTERS, ENV, NOW);
  assert.deepEqual(Object.keys(queries), ['targets', 'days', 'cells']);
  for (const sql of Object.values(queries)) {
    assert.match(sql, /SUM\(_sample_interval\)/);
    assert.match(sql, /MAX\(_sample_interval\)/);
    assert.ok(
      sql.includes(
        `timestamp >= toDateTime(${Date.parse('2026-09-28T00:00:00Z') / 1000})`
      )
    );
    assert.ok(
      sql.includes(`timestamp <= toDateTime(${Math.floor(NOW / 1000)})`)
    );
    assert.match(sql, /FORMAT JSON$/);
  }
  assert.match(
    queries.days ?? '',
    /formatDateTime\(timestamp, '%Y-%m-%d'\) AS date/
  );
  assert.match(queries.cells ?? '', /blob7 = 'pointer'/);
  assert.match(queries.cells ?? '', /double3 AS x/);
  assert.match(queries.targets ?? '', /site_click_events/);
});

test('invalid filters, datasets and injection attempts are rejected before any query is built', () => {
  for (const bad of [
    { ...FILTERS, page: "/'; DROP TABLE x" },
    { ...FILTERS, range: '180d' },
    { ...FILTERS, viewport: 'desktop' },
    { ...FILTERS, sql: 'SELECT *' },
  ] as Filters[]) {
    assert.throws(() => buildQueries(bad, ENV, NOW));
  }
  assert.throws(() =>
    buildQueries(FILTERS, { ...ENV, HEATMAP_DATASET: 'x; DROP' }, NOW)
  );
});

test('the preview dataset is read only when it is configured', () => {
  assert.match(
    buildQueries(
      FILTERS,
      { ...ENV, HEATMAP_DATASET: 'site_click_events_preview' },
      NOW
    ).targets ?? '',
    /FROM site_click_events_preview/
  );
});
