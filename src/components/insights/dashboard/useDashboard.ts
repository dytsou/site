import { useCallback, useRef, useState } from 'react';
import { HEATMAP_PAGES } from '../../../../shared/heatmap-contract';
import type { Band, Theme } from './types';
import { useFocusOnPage } from './useFocusOnPage';
import { useReport } from './useReport';

/** Everything the dashboard needs: report state, focus handling, and the preview's band and theme. */
export function useDashboard() {
  const pendingPageFocus = useRef(false);
  const pageHeading = useRef<HTMLHeadingElement>(null);
  const setPendingFocus = useCallback((pending: boolean) => {
    pendingPageFocus.current = pending;
  }, []);
  const takePendingFocus = useCallback(() => {
    const pending = pendingPageFocus.current;
    pendingPageFocus.current = false;
    return pending;
  }, []);

  const report = useReport(setPendingFocus);
  const [previewBand, setPreviewBand] = useState<Band>('wide');
  const [theme, setTheme] = useState<Theme>('light');
  useFocusOnPage(
    report.filters.mode,
    report.report,
    takePendingFocus,
    pageHeading
  );

  const pageLabel = HEATMAP_PAGES.find(
    (item) => item.path === report.filters.page
  )?.label;
  const band =
    report.filters.viewport === 'all' ? previewBand : report.filters.viewport;

  return {
    ...report,
    pageLabel,
    band,
    theme,
    setTheme,
    setPreviewBand,
    pageHeading,
  };
}
