import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFor, createFixture, installFor } from './fixture';

test('private, query-preview and path/metadata mismatch never install a collector', () => {
  for (const options of [
    { path: '/insights/' },
    { search: '?heatmap-preview=1&private=secret' },
    { path: '/unknown/' },
  ]) {
    const f = createFixture(options);
    assert.equal(buildFor(f), null);
    installFor(f);
    assert.equal(f.listeners.size, 0);
  }
  const f = createFixture();
  f.win.location.pathname = '/contact/';
  assert.equal(buildFor(f), null);
});

test('capture sends once before state changes, omits credentials, keeps navigation usable on delivery failure', async () => {
  const f = createFixture({ target: 'nav.menu', state: 'closed' });
  f.control.tagName = 'BUTTON';
  const cleanup = installFor(f);
  const registered = f.listeners.get('click');
  assert.ok(registered);
  assert.equal(registered.options.capture, true);
  assert.equal(registered.options.passive, true);

  registered.listener(f.click as never);
  f.control.dataset.heatmapState = 'open';
  assert.equal(f.requests.length, 1);
  const [url, init] = f.requests[0] as [
    string,
    RequestInit & { keepalive: boolean },
  ];
  assert.equal(url, '/api/click-events');
  assert.equal(init.credentials, 'omit');
  assert.equal(init.keepalive, true);
  assert.equal(JSON.parse(String(init.body)).state, 'closed');

  f.win.fetch = () => Promise.reject(new Error('network'));
  assert.doesNotThrow(() => registered.listener(f.click as never));
  await new Promise((resolve) => setImmediate(resolve));
  f.win.fetch = () => {
    throw new Error('unavailable');
  };
  assert.doesNotThrow(() => registered.listener(f.click as never));
  cleanup();
  assert.equal(f.listeners.size, 0);
});
