import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { onRequest } from '../../../functions/api/click-events';
import { MAX_EVENT_BYTES } from '../../../shared/heatmap-contract';
import { assertResponse, context, ORIGIN, pointer, request } from './fixture';

const encoder = new TextEncoder();

function oversizedStream(exact: string): {
  stream: ReadableStream<Uint8Array>;
  cancelled: () => boolean;
} {
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(exact));
      controller.enqueue(encoder.encode('é'));
    },
    cancel() {
      cancelled = true;
    },
  });
  return { stream, cancelled: () => cancelled };
}

test('stream limit counts bytes, accepts 2048, cancels oversized input even without honest Content-Length', async () => {
  const json = JSON.stringify(pointer());
  const exact = json.padEnd(MAX_EVENT_BYTES, ' ');
  const accepted = context(request(exact));
  await assertResponse(await onRequest(accepted), 204);
  assert.equal(accepted.writes.length, 1);

  for (const length of [null, '1', '2048']) {
    const { stream, cancelled } = oversizedStream(exact);
    const headers: Record<string, string> = {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
    };
    if (length !== null) headers['Content-Length'] = length;
    const ctx = context(
      request(stream, { headers, duplex: 'half' } as RequestInit)
    );
    await assertResponse(await onRequest(ctx), 413);
    assert.equal(ctx.writes.length, 0);
    assert.equal(cancelled(), true);
  }

  const ctx = context(
    request(json, {
      headers: {
        Origin: ORIGIN,
        'Content-Type': 'application/json',
        'Content-Length': '2049',
      },
    })
  );
  await assertResponse(await onRequest(ctx), 413);
  assert.equal(ctx.writes.length, 0);
});

test('stream errors and invalid UTF-8 fail generically without writes', async () => {
  const streams = [
    new ReadableStream({
      start(controller) {
        controller.error(new Error('secret-stream'));
      },
    }),
    new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array([255]));
        controller.close();
      },
    }),
  ];
  for (const stream of streams) {
    const ctx = context(request(stream, { duplex: 'half' } as RequestInit));
    await assertResponse(await onRequest(ctx), 400);
    assert.equal(ctx.writes.length, 0);
  }
});

test('unconfigured origins fail closed with no writes', async () => {
  for (const config of [
    undefined,
    '',
    'bad-json',
    '[]',
    JSON.stringify(['*']),
    JSON.stringify([`${ORIGIN}/path`]),
  ]) {
    const ctx = context(request(), { HEATMAP_PUBLIC_ORIGINS: config });
    await assertResponse(await onRequest(ctx), 503);
    assert.equal(ctx.writes.length, 0);
  }
});

test('an unavailable binding or a throwing write fails closed without leaking the error', async (t: TestContext) => {
  const logs: unknown[][] = [];
  t.mock.method(console, 'error', (...args: unknown[]) => logs.push(args));
  for (const binding of [undefined, null, {}]) {
    const ctx = context(request(), { CLICK_EVENTS: binding });
    await assertResponse(await onRequest(ctx), 503);
    assert.equal(ctx.writes.length, 0);
  }

  let writes = 0;
  const ctx = context(request(), {
    CLICK_EVENTS: {
      writeDataPoint() {
        writes++;
        throw new Error('secret-upstream');
      },
    },
  });
  await assertResponse(await onRequest(ctx), 503);
  assert.equal(writes, 1);
  assert.equal(JSON.stringify(logs).includes('secret'), false);
});
