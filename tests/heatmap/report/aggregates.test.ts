import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CELL,
  DAY,
  ENV,
  FILTERS,
  fixture,
  NOW,
  target,
  weighted,
} from './fixture';
import { readReport } from './fixture';

test('varying row sample intervals produce weighted target/day/cell counts and recorded click shares', async () => {
  const result = await readReport(FILTERS, ENV, {
    now: NOW,
    fetchImpl: fixture({
      targets: [target('home.projects', 11, 3, 5), target('nav.home', 2, 1, 2)],
      days: [DAY],
      cells: [CELL],
    }),
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.total, 13);
  assert.equal(result.sampled, true);
  assert.equal(result.targets[0]?.count, 11);
  assert.equal(result.targets[0]?.share, 11 / 13);
  assert.equal(result.days[0]?.count, 13);
  assert.equal(result.cells[0]?.count, 11);
  assert.deepEqual(result.pageViews, {
    status: 'unavailable',
    source: 'Cloudflare Web Analytics',
  });
  assert.doesNotMatch(JSON.stringify(result), /private-token/);
});

test('overview reports each allowed page', async () => {
  const overview = await readReport(
    { mode: 'overview', range: '30d', viewport: 'wide' },
    ENV,
    {
      now: NOW,
      fetchImpl: fixture({
        pages: [{ page: '/', ...weighted(11, 3, 5) }],
        days: [{ ...DAY, ...weighted(11, 3, 5) }],
      }),
    }
  );
  assert.equal(overview.pages.length, 5);
  assert.equal(overview.pages[0]?.count, 11);
  assert.equal(overview.total, 11);
});

test('retired layouts and target identifiers stay safe and visible', async () => {
  const result = await readReport(FILTERS, ENV, {
    now: NOW,
    fetchImpl: fixture({
      targets: [target('retired.safe-control', 11, 3, 5)],
      days: [{ ...DAY, ...weighted(11, 3, 5) }],
      cells: [{ ...CELL, target: 'retired.safe-control', layout: 'home-v0' }],
    }),
  });
  assert.equal(result.targets[0]?.label, 'retired.safe-control');
  assert.equal(result.cells[0]?.layout, 'home-v0');
});
