import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createThemeView } from './fixture';

test('preview class changes publish the theme without persisting the toolbar choice', () => {
  const view = createThemeView();
  assert.equal(view.useTheme().theme, 'light');
  view.mutateTheme('dark');
  assert.equal(view.notifications(), 1);
  assert.equal(view.persisted.size, 0);

  const current = view.useTheme();
  assert.equal(current.theme, 'dark');
  current.toggleTheme();
  assert.equal(view.root.classList.contains('light'), true);
  assert.equal(view.persisted.get('theme'), 'light');
});

test('theme subscription cleanup disconnects the class observer', () => {
  const view = createThemeView();
  view.useTheme();
  assert.equal(view.observers.length, 1);
  view.cleanups[0]?.();
  assert.equal(view.observers[0]?.disconnected, true);
  view.mutateTheme('dark');
  assert.equal(view.notifications(), 0);
});
