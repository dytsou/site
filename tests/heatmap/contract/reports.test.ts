import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getReportWindow,
  validateReportFilters,
} from '../../../shared/heatmap-contract';
import { NOW } from './fixture';

test('report filters accept only fixed aggregate query shapes', () => {
  assert.deepEqual(
    validateReportFilters({ mode: 'overview', range: '7d', viewport: 'all' }),
    {
      mode: 'overview',
      range: '7d',
      viewport: 'all',
    }
  );
  assert.deepEqual(
    validateReportFilters({
      mode: 'page',
      page: '/projects/',
      range: '90d',
      viewport: 'wide',
    }),
    { mode: 'page', range: '90d', viewport: 'wide', page: '/projects/' }
  );
});

test('report filters reject raw modes, unknown ranges, stray fields and non-objects', () => {
  for (const input of [
    { mode: 'raw', range: '7d', viewport: 'all' },
    { mode: 'overview', range: '365d', viewport: 'all' },
    { mode: 'overview', range: '7d', viewport: 'mobile' },
    { mode: 'overview', range: '7d', viewport: 'all', page: '/' },
    { mode: 'page', range: '30d', viewport: 'all' },
    { mode: 'page', range: '30d', viewport: 'all', page: '/insights/' },
    { mode: 'overview', range: '7d', viewport: 'all', sql: 'SELECT *' },
    null,
    [],
  ]) {
    assert.throws(() => validateReportFilters(input), TypeError);
  }
});

test('UTC report windows include exactly N calendar dates through injected now', () => {
  assert.deepEqual(getReportWindow('7d', NOW), {
    start: '2026-09-28T00:00:00.000Z',
    end: '2026-10-04T12:34:56.000Z',
    days: 7,
  });
  assert.equal(getReportWindow('30d', NOW).start, '2026-09-05T00:00:00.000Z');
  assert.equal(getReportWindow('90d', NOW).start, '2026-07-07T00:00:00.000Z');
  assert.equal(
    getReportWindow('7d', Date.parse('2026-03-01T00:00:00Z')).start,
    '2026-02-23T00:00:00.000Z'
  );
  assert.throws(() => getReportWindow('1d' as never, NOW), TypeError);
  assert.throws(() => getReportWindow('7d', NaN), TypeError);
});
