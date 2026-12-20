import { useState, type RefObject } from 'react';
import type { Band, Report, Summary, Theme } from './types';
import { useAttachPreview, useThemeSync } from './usePreviewEffects';

interface Observed {
  theme: string;
  band: Band;
}

/** Iframe state for one preview: which page/band/retry it shows, what loaded, and the live summary. */
export function usePreviewFrame(
  iframe: RefObject<HTMLIFrameElement | null>,
  report: Report,
  band: Band,
  theme: Theme
) {
  const [loaded, setLoaded] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [observed, setObserved] = useState<Observed | null>(null);

  const page = report.filters.page ?? '';
  const previewKey = `${page}:${band}:${retry}`;
  useThemeSync(iframe, theme, band, previewKey, loaded, setObserved);
  useAttachPreview(
    iframe,
    page,
    report.cells,
    previewKey,
    loaded,
    setSummary,
    setFailed
  );

  return {
    page,
    previewKey,
    loaded,
    setLoaded,
    failed,
    setFailed,
    setSummary,
    setObserved,
    observed,
    shownSummary: loaded === previewKey ? summary : null,
    reload: () => {
      setLoaded(null);
      setRetry((value) => value + 1);
    },
  };
}

export type PreviewFrameState = ReturnType<typeof usePreviewFrame>;
