import { useEffect, type RefObject } from 'react';
import type { Filters, Report } from './types';

/** Moves focus to the page heading once a requested page report arrives. */
export function useFocusOnPage(
  mode: Filters['mode'],
  report: Report | undefined,
  takePendingFocus: () => boolean,
  heading: RefObject<HTMLHeadingElement | null>
): void {
  useEffect(() => {
    if (mode !== 'page' || !report) return;
    if (!takePendingFocus()) return;
    heading.current?.focus();
  }, [mode, report, takePendingFocus, heading]);
}
