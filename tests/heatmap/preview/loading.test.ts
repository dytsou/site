import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createReportLoader } from '../../../src/components/insights/report/loader';
import { deferred, overview, page, type Published, response } from './fixture';

type Loader = Parameters<typeof createReportLoader>;

function publishTo(list: Published[]): Loader[1] {
  return ((state: Published) => list.push(state)) as Loader[1];
}

test('filter changes immediately withhold old counts and ignore older success even if abort is ignored', async () => {
  const a = deferred<unknown>();
  const b = deferred<unknown>();
  const published: Published[] = [];
  const requests: { init: { signal: AbortSignal } }[] = [];
  const loader = createReportLoader(
    ((_url: string, init: { signal: AbortSignal }) => {
      requests.push({ init });
      return requests.length === 1 ? a.promise : b.promise;
    }) as unknown as Loader[0],
    publishTo(published)
  );

  const first = loader.load(overview as never);
  const second = loader.load(page as never);
  assert.equal(requests[0]?.init.signal.aborted, true);
  assert.equal(published.at(-1)?.status, 'loading');
  assert.equal(published.at(-1)?.report, undefined);

  b.resolve(response(page, 20));
  await second;
  a.resolve(response(overview, 999));
  await first;
  assert.equal(published.at(-1)?.report?.total, 20);
  assert.deepEqual(published.at(-1)?.filters, page);
  assert.equal(
    published.some((state) => state.report?.total === 999),
    false
  );
});

test('an older failure cannot replace a newer report', async () => {
  const a = deferred<unknown>();
  const b = deferred<unknown>();
  const published: Published[] = [];
  let calls = 0;
  const loader = createReportLoader(
    (() => (++calls === 1 ? a.promise : b.promise)) as unknown as Loader[0],
    publishTo(published)
  );
  const first = loader.load(overview as never);
  const second = loader.load(page as never);
  b.resolve(response(page, 20));
  await second;
  a.resolve({ ok: false, status: 503 });
  await first;
  assert.equal(published.at(-1)?.report?.total, 20);
});
