import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installPreviewNavigation } from '../../../src/components/insights/preview';

type Listener = (event: TestEvent) => void;

interface TestEvent {
  type?: string;
  key?: string;
  prevented?: boolean;
  stopped?: boolean;
  target: {
    closest: () => { tagName: string; dataset: Record<string, string> };
  };
  preventDefault(): void;
  stopImmediatePropagation(): void;
}

function event(tag: string, action: string, key?: string): TestEvent {
  return {
    key,
    target: {
      closest: () => ({
        tagName: tag,
        dataset: { heatmapPreviewAction: action },
      }),
    },
    preventDefault() {
      this.prevented = true;
    },
    stopImmediatePropagation() {
      this.stopped = true;
    },
  };
}

function installInto(pathname: string, listeners: Map<string, Listener>) {
  const doc = {
    addEventListener: (name: string, fn: Listener) => listeners.set(name, fn),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  return installPreviewNavigation(
    doc as never,
    {
      location: { pathname, search: '?heatmap-preview=1' },
    } as never
  );
}

test('preview captures link, keyboard, middle and form navigation', () => {
  const listeners = new Map<string, Listener>();
  const cleanup = installInto('/', listeners);
  for (const name of [
    'click',
    'auxclick',
    'contextmenu',
    'keydown',
    'submit',
  ]) {
    const e = event('A', 'toggle', 'Enter');
    e.type = name;
    listeners.get(name)?.(e);
    assert.equal(e.prevented, true);
    assert.equal(e.stopped, true);
  }
  cleanup();
  assert.equal(listeners.size, 0);
});

test('safe buttons and plain keys remain interactive inside the preview', () => {
  const listeners = new Map<string, Listener>();
  installInto('/', listeners);
  for (const action of ['toggle', 'slide']) {
    const e = event('BUTTON', action);
    listeners.get('click')?.(e);
    assert.equal(e.prevented, undefined);
  }
  const tab = event('A', '', 'Tab');
  tab.type = 'keydown';
  listeners.get('keydown')?.(tab);
  assert.equal(tab.prevented, undefined);
});

test('preview navigation is not installed on pages outside the public registry', () => {
  const listeners = new Map<string, Listener>();
  installInto('/insights/', listeners);
  assert.equal(listeners.size, 0);
});
