import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

interface FakeClassList {
  contains(name: string): boolean;
  add(...names: string[]): void;
  remove(...names: string[]): void;
}

export interface FakeRoot {
  classList: FakeClassList;
}

export interface FakeObserver {
  callback: (records: unknown[]) => void;
  disconnected: boolean;
}

export interface ThemeView {
  useTheme(): { theme: string; toggleTheme(): void };
  root: FakeRoot;
  observers: FakeObserver[];
  cleanups: (() => void)[];
  persisted: Map<string, string>;
  notifications(): number;
  mutateTheme(theme: string): void;
}

function createRoot(classes: Set<string>): FakeRoot {
  return {
    classList: {
      contains: (name) => classes.has(name),
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
    },
  };
}

function compileUseTheme(): string {
  const source = readFileSync(
    path.join(import.meta.dirname, '../../../src/hooks/useTheme.ts'),
    'utf8'
  );
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
}

function createObserverClass(observers: FakeObserver[], root: FakeRoot) {
  return class implements FakeObserver {
    callback: FakeObserver['callback'];
    disconnected = false;

    constructor(callback: FakeObserver['callback']) {
      this.callback = callback;
      observers.push(this);
    }

    observe(
      element: unknown,
      options: { attributeFilter: Iterable<string> }
    ): void {
      assert.equal(element, root);
      assert.deepEqual(Array.from(options.attributeFilter), ['class']);
    }

    disconnect(): void {
      this.disconnected = true;
    }
  };
}

/** React's hook surface for the theme hook: subscriptions are recorded so tests can clean them up. */
function createHookStub(cleanups: (() => void)[], notify: () => void) {
  return {
    useCallback: <T>(callback: T) => callback,
    useSyncExternalStore: (
      subscribe: (listener: () => void) => () => void,
      getSnapshot: () => string
    ) => {
      cleanups.push(subscribe(notify));
      return getSnapshot();
    },
  };
}

export function createThemeView(): ThemeView {
  const classes = new Set(['light']);
  const observers: FakeObserver[] = [];
  const cleanups: (() => void)[] = [];
  const persisted = new Map<string, string>();
  const root = createRoot(classes);
  const exports: { useTheme?: () => { theme: string; toggleTheme(): void } } =
    {};
  let notifications = 0;

  vm.runInNewContext(compileUseTheme(), {
    exports,
    require: () =>
      createHookStub(cleanups, () => {
        notifications++;
      }),
    document: { documentElement: root },
    localStorage: {
      setItem: (key: string, value: string) => persisted.set(key, value),
    },
    MutationObserver: createObserverClass(observers, root),
  });

  return {
    useTheme: () => exports.useTheme!(),
    root,
    observers,
    cleanups,
    persisted,
    notifications: () => notifications,
    mutateTheme(theme) {
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      observers.forEach((observer) => {
        if (!observer.disconnected) observer.callback([]);
      });
    },
  };
}
