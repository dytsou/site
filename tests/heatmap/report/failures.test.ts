import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENV, FILTERS, fixture, NOW, target, weighted } from './fixture';
import { readReport } from './fixture';

const ROW_LIMIT = 501;
const tooManyTargets = Array.from({ length: ROW_LIMIT }, (_, index) =>
  target(`retired.${index}`, 1, 1, 1)
);

const BAD_RESPONSES: (typeof fetch)[] = [
  (async () => new Response('secret', { status: 403 })) as typeof fetch,
  (async () => new Response('bad')) as typeof fetch,
  (async () => Response.json({ data: {} })) as typeof fetch,
  (async () => Response.json({ data: [], rows: 2 })) as typeof fetch,
  fixture({ targets: [target('home.projects', -1, 1, 1)] }),
  fixture({ targets: [target('<script>', 1, 1, 1)] }),
  fixture({
    targets: [
      target('home.projects', 11, 3, 5),
      target('home.projects', 11, 3, 5),
    ],
  }),
  fixture({ targets: tooManyTargets }),
  (async () => new Response('x'.repeat(600_000))) as typeof fetch,
];

test('empty differs from missing config', async () => {
  assert.equal(
    (await readReport(FILTERS, ENV, { now: NOW, fetchImpl: fixture({}) }))
      .status,
    'empty'
  );
  await assert.rejects(() => readReport(FILTERS, {}, { now: NOW }));
});

test('invalid rows, HTTP failures, malformed and oversized responses are rejected', async () => {
  for (const fetchImpl of BAD_RESPONSES) {
    await assert.rejects(() =>
      readReport(FILTERS, ENV, { now: NOW, fetchImpl })
    );
  }
});

test('timeouts include stalled body streams', async () => {
  await assert.rejects(() =>
    readReport(FILTERS, ENV, {
      now: NOW,
      timeoutMs: 20,
      fetchImpl: (async () =>
        new Response(new ReadableStream({ start() {} }))) as typeof fetch,
    })
  );
});

test('optional page-view failures preserve click aggregates and never leak the analytics token', async () => {
  const clickFetch = fixture({
    targets: [target('home.projects', 1, 1, 1)],
    days: [{ date: '2026-10-04', ...weighted(1, 1, 1) }],
    cells: [
      {
        target: 'home.projects',
        layout: 'home-v1',
        build: 'abcdef1',
        viewport: 'narrow',
        theme: 'light',
        state: 'default',
        x: 2,
        y: 3,
        ...weighted(1, 1, 1),
      },
    ],
  });
  const result = await readReport(
    FILTERS,
    {
      ...ENV,
      HEATMAP_WEB_ANALYTICS_SITE_TAG: 'b'.repeat(32),
      HEATMAP_WEB_ANALYTICS_HOST: 'dy.tsou.me',
      HEATMAP_WEB_ANALYTICS_TOKEN: 'context-secret',
    },
    {
      now: NOW,
      fetchImpl: (url: string | URL | Request, init?: RequestInit) =>
        String(url).includes('/graphql')
          ? Promise.resolve(Response.json({ errors: [{ message: 'failure' }] }))
          : clickFetch(url, init),
    }
  );
  assert.equal(result.total, 1);
  assert.equal(result.pageViews.status, 'unavailable');
  assert.doesNotMatch(JSON.stringify(result), /context-secret|conversion/);
});
