import { useEffect, type RefObject } from 'react';
import { attachHeatmapPreview, type Cell } from '../preview';
import type { Band, Summary, Theme } from './types';

/** Mirrors the chosen theme into the iframe and reports the theme it actually shows. */
export function useThemeSync(
  iframe: RefObject<HTMLIFrameElement | null>,
  theme: Theme,
  band: Band,
  key: string,
  loaded: string | null,
  setObserved: (observed: { theme: string; band: Band }) => void
): void {
  useEffect(() => {
    const frame = iframe.current;
    if (!frame || loaded !== key) return;
    try {
      const html = frame.contentDocument?.documentElement;
      if (!html) return;
      html.classList.remove('light', 'dark');
      html.classList.add(theme);
      const observer = new MutationObserver(() =>
        setObserved({
          theme: html.classList.contains('dark') ? 'dark' : 'light',
          band,
        })
      );
      observer.observe(html, { attributes: true, attributeFilter: ['class'] });
      return () => observer.disconnect();
    } catch {
      /* A failed preview is reported by the attach effect. */
    }
  }, [iframe, theme, loaded, band, key, setObserved]);
}

/** Attaches the heatmap overlay to the loaded iframe; failures surface as a retryable state. */
export function useAttachPreview(
  iframe: RefObject<HTMLIFrameElement | null>,
  page: string,
  cells: Cell[],
  key: string,
  loaded: string | null,
  setSummary: (summary: Summary) => void,
  setFailed: (failed: boolean) => void
): void {
  useEffect(() => {
    const frame = iframe.current;
    if (!frame || loaded !== key) return;
    let canceled = false;
    try {
      const cleanup = attachHeatmapPreview(frame, page, cells, setSummary);
      return () => {
        canceled = true;
        cleanup();
      };
    } catch {
      queueMicrotask(() => {
        if (!canceled) setFailed(true);
      });
      return () => {
        canceled = true;
      };
    }
  }, [iframe, page, cells, loaded, key, setSummary, setFailed]);
}
