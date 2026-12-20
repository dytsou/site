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

const CONTEXT_ENV = {
  ...ENV,
  HEATMAP_WEB_ANALYTICS_SITE_TAG: 'b'.repeat(32),
  HEATMAP_WEB_ANALYTICS_HOST: 'dy.tsou.me',
  HEATMAP_WEB_ANALYTICS_TOKEN: 'context-secret',
};

const CLICKS = fixture({
  targets: [target('home.projects', 1, 1, 1)],
  days: [{ ...DAY, ...weighted(1, 1, 1) }],
  cells: [{ ...CELL, ...weighted(1, 1, 1) }],
});

/** Web Analytics answers for '/' on 2026-10-04 only; the request must be scoped to that page and window. */
async function analyticsFetch(
  url: string | URL | Request,
  init?: RequestInit
): Promise<Response> {
  if (!String(url).includes('/graphql')) return CLICKS(url, init);
  const body = JSON.parse(String(init?.body)) as {
    variables: { filter: Record<string, string> };
  };
  assert.equal(body.variables.filter.requestPath, '/');
  assert.equal(body.variables.filter.datetime_geq, '2026-09-28T00:00:00.000Z');
  assert.equal(
    new Headers(init?.headers).get('Authorization'),
    'Bearer context-secret'
  );
  return Response.json({
    data: {
      viewer: {
        accounts: [
          {
            rumPageloadEventsAdaptiveGroups: [
              {
                count: 10,
                dimensions: { requestPath: '/', date: '2026-10-04' },
              },
            ],
          },
        ],
      },
    },
  });
}

test('optional Web Analytics context uses only matched pages and dates and stays separate from click shares', async () => {
  const report = await readReport(FILTERS, CONTEXT_ENV, {
    now: NOW,
    fetchImpl: analyticsFetch as typeof fetch,
  });
  assert.equal(report.pageViews.status, 'ready');
  assert.equal(report.pageViews.total, 10);
  assert.equal(report.targets[0]?.share, 1);
  assert.equal(report.total, 1);
});

test('page-view context is unavailable for a viewport-filtered report', async () => {
  const filtered = await readReport(
    { ...FILTERS, viewport: 'narrow' } as typeof FILTERS,
    CONTEXT_ENV,
    {
      now: NOW,
      fetchImpl: CLICKS,
    }
  );
  assert.equal(filtered.pageViews.status, 'unavailable');
});
