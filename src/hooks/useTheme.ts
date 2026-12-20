import { useCallback, useSyncExternalStore } from 'react';
import { createThemeStore, type Theme, type ThemeStore } from './theme/store';

export type { Theme };

let store: ThemeStore | undefined;

function observeClassChanges(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
}

/** Created on first client use, so importing this module during server render touches no browser API. */
function themeStore(): ThemeStore {
  store ??= createThemeStore(
    document.documentElement,
    localStorage,
    observeClassChanges
  );
  return store;
}

const subscribe = (listener: () => void) => themeStore().subscribe(listener);
const getThemeSnapshot = (): Theme => themeStore().getSnapshot();
const getServerThemeSnapshot = (): Theme => 'light';

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = useCallback(() => {
    themeStore().apply(theme === 'light' ? 'dark' : 'light');
  }, [theme]);

  return { theme, toggleTheme };
}
