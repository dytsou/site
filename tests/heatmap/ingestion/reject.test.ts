import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest } from '../../../functions/api/click-events';
import { assertResponse, context, ORIGIN, pointer, request } from './fixture';

test('unapproved, malformed, missing and preview origins never write', async () => {
  for (const value of [
    null,
    'null',
    'https://unrelated.example',
    'https://preview.dy-tsou-me.pages.dev',
    `${ORIGIN}/`,
    `${ORIGIN}/?secret=1`,
    'http://dy.tsou.me',
  ]) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (value !== null) headers.Origin = value;
    const ctx = context(request(undefined, { headers }));
    await assertResponse(await onRequest(ctx), 403);
    assert.equal(ctx.writes.length, 0);
  }
});

test('wrong method and media type never write', async () => {
  for (const method of ['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE']) {
    const ctx = context(request(null, { method }));
    const response = await onRequest(ctx);
    assert.equal(response.headers.get('Allow'), 'POST');
    await assertResponse(response, 405);
    assert.equal(ctx.writes.length, 0);
  }
  const ctx = context(
    request(undefined, {
      headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' },
    })
  );
  await assertResponse(await onRequest(ctx), 415);
  assert.equal(ctx.writes.length, 0);
});

const MUTATIONS: Record<string, unknown>[] = [
  { visitorId: 'secret-visitor' },
  { cookie: 'secret-cookie' },
  { text: 'secret-form' },
  { page: '/?secret=1' },
  { page: '/insights/' },
  { target: 'contact.email' },
  { layout: 'home-v99' },
  { state: 'secret-state' },
  { x: 16 },
  { y: 0.5 },
  { pageX: 100_001 },
  { time: 0 },
  { kind: 'keyboard' },
];

test('invalid JSON, fields, paths, targets, states and coordinates never write', async () => {
  const event = pointer();
  const bodies = [
    '',
    '{',
    'null',
    '[]',
    JSON.stringify([event]),
    ...MUTATIONS.map((change) => JSON.stringify({ ...event, ...change })),
  ];
  for (const body of bodies) {
    const ctx = context(request(body));
    await assertResponse(await onRequest(ctx), 400);
    assert.equal(ctx.writes.length, 0);
  }
});
