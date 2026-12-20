export type Theme = 'light' | 'dark';

export interface ThemeRoot {
  classList: {
    contains(name: string): boolean;
    add(...names: string[]): void;
    remove(...names: string[]): void;
  };
}

export interface ThemeStorage {
  setItem(key: string, value: string): void;
}

/** Calls `listener` on class changes to the root; returns the function that stops watching. */
export type WatchClassChanges = (listener: () => void) => () => void;

export function themeOf(root: ThemeRoot): Theme {
  return root.classList.contains('dark') ? 'dark' : 'light';
}

/** The theme lives in the root's class list. Choices are persisted; external class changes are not. */
export function createThemeStore(
  root: ThemeRoot,
  storage: ThemeStorage,
  watch: WatchClassChanges
) {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    getSnapshot: (): Theme => themeOf(root),
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      const stopWatching = watch(listener);
      return () => {
        listeners.delete(listener);
        stopWatching();
      };
    },
    apply(theme: Theme): void {
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      storage.setItem('theme', theme);
      notify();
    },
  };
}

export type ThemeStore = ReturnType<typeof createThemeStore>;
