import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createReportLoader,
  fillReportDays,
} from '../../../src/components/insights/report/loader';
import { deferred, overview, page, type Published, response } from './fixture';

type Loader = Parameters<typeof createReportLoader>;

function publishTo(list: Published[]): Loader[1] {
  return ((state: Published) => list.push(state)) as Loader[1];
}

test('mismatched applied filters fail closed and cancellation publishes nothing further', async () => {
  const published: Published[] = [];
  const mismatch = createReportLoader(
    (async () => response(overview, 123)) as unknown as Loader[0],
    publishTo(published)
  );
  await mismatch.load(page as never);
  assert.equal(published.at(-1)?.status, 'unavailable');
  assert.equal(published.at(-1)?.report, undefined);

  const c = deferred<unknown>();
  const canceled = createReportLoader(
    () => c.promise as never,
    publishTo(published)
  );
  const pending = canceled.load(page as never);
  const before = published.length;
  canceled.cancel();
  c.resolve(response(page, 456));
  await pending;
  assert.equal(published.length, before);
});

test('service errors are unavailable, owner denial is generic, and valid empty remains empty', async () => {
  for (const [status, expected] of [
    [503, 'unavailable'],
    [403, 'denied'],
    [400, 'invalid'],
  ] as const) {
    let state: Published | undefined;
    await createReportLoader(
      (async () => ({ ok: false, status })) as unknown as Loader[0],
      (next) => {
        state = next as Published;
      }
    ).load(overview as never);
    assert.equal(state?.status, expected);
    assert.equal(state?.report, undefined);
  }

  let empty: Published | undefined;
  await createReportLoader(
    (async () => response(overview, 0)) as unknown as Loader[0],
    (next) => {
      empty = next as Published;
    }
  ).load(overview as never);
  assert.equal(empty?.status, 'empty');
  assert.equal(empty?.report?.total, 0);
});

test('daily activity keeps missing UTC dates in their calendar positions', () => {
  const result = fillReportDays(
    { start: '2026-10-01T12:30:00Z', end: '2026-10-04T12:30:00Z' },
    [
      { date: '2026-10-01', count: 15 },
      { date: '2026-10-04', count: 20 },
    ]
  );
  assert.deepEqual(result, [
    { date: '2026-10-01', count: 15 },
    { date: '2026-10-02', count: 0 },
    { date: '2026-10-03', count: 0 },
    { date: '2026-10-04', count: 20 },
  ]);
});
