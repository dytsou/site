import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createThemeStore, themeOf } from '../../../src/hooks/theme/store';

function fakeRoot(initial: string[]) {
  const classes = new Set(initial);
  return {
    classes,
    classList: {
      contains: (name: string) => classes.has(name),
      add: (...names: string[]) => names.forEach((name) => classes.add(name)),
      remove: (...names: string[]) =>
        names.forEach((name) => classes.delete(name)),
    },
  };
}

/** Records each watcher so a test can fire a class change, or check that cleanup disconnected it. */
function fakeWatcher() {
  const watched: { listener: () => void; disconnected: boolean }[] = [];
  const watch = (listener: () => void) => {
    const entry = { listener, disconnected: false };
    watched.push(entry);
    return () => {
      entry.disconnected = true;
    };
  };
  const externalChange = () =>
    watched.forEach((entry) => !entry.disconnected && entry.listener());
  return { watched, watch, externalChange };
}

test('themeOf reads the dark class and defaults to light', () => {
  assert.equal(themeOf(fakeRoot(['light'])), 'light');
  assert.equal(themeOf(fakeRoot(['dark'])), 'dark');
});

test('applying a theme updates the root, persists the choice, and notifies subscribers', () => {
  const root = fakeRoot(['light']);
  const storage = new Map<string, string>();
  const watcher = fakeWatcher();
  const store = createThemeStore(
    root,
    { setItem: (key, value) => storage.set(key, value) },
    watcher.watch
  );
  let notified = 0;
  store.subscribe(() => notified++);

  store.apply('dark');

  assert.equal(store.getSnapshot(), 'dark');
  assert.equal(storage.get('theme'), 'dark');
  assert.equal(notified, 1);
});

test('an external class change notifies subscribers without persisting anything', () => {
  const root = fakeRoot(['light']);
  const storage = new Map<string, string>();
  const watcher = fakeWatcher();
  const store = createThemeStore(
    root,
    { setItem: (key, value) => storage.set(key, value) },
    watcher.watch
  );
  let notified = 0;
  store.subscribe(() => notified++);

  root.classes.delete('light');
  root.classes.add('dark');
  watcher.externalChange();

  assert.equal(store.getSnapshot(), 'dark');
  assert.equal(notified, 1);
  assert.equal(storage.size, 0);
});

test('unsubscribing removes the listener and disconnects its watcher', () => {
  const root = fakeRoot(['light']);
  const watcher = fakeWatcher();
  const store = createThemeStore(
    root,
    { setItem: () => undefined },
    watcher.watch
  );
  let notified = 0;
  const unsubscribe = store.subscribe(() => notified++);

  unsubscribe();
  store.apply('dark');

  assert.equal(watcher.watched[0]?.disconnected, true);
  assert.equal(notified, 0);
});
