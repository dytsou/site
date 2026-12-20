import { useEffect, useState } from 'react';
import { createReportLoader, sameReportFilters } from '../report/loader';
import type { Filters, LoadState } from './types';

const DEFAULT_FILTERS: Filters = {
  mode: 'overview',
  range: '7d',
  viewport: 'all',
};

/** Loads the report for the current filters; stale responses never reach the UI. */
export function useReport(setPendingFocus: (pending: boolean) => void) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [state, setState] = useState<LoadState>({ status: 'loading', filters });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const loader = createReportLoader(window.fetch.bind(window), (next) =>
      // The loader validates the payload shape before publishing it.
      setState(next as LoadState)
    );
    void loader.load(filters);
    return () => loader.cancel();
  }, [filters, retryCount]);

  // The filter event renders before the effect; withhold old data in that render too.
  const applied: LoadState = sameReportFilters(state.filters, filters)
    ? state
    : { status: 'loading', filters };

  const change = (patch: Partial<Filters>) =>
    setFilters((current) => ({ ...current, ...patch }));

  const openPage = (page: string) => {
    setPendingFocus(true);
    change({ mode: 'page', page });
  };

  const showAllPages = () => {
    setPendingFocus(false);
    setFilters(({ range, viewport }) => ({
      mode: 'overview',
      range,
      viewport,
    }));
  };

  return {
    filters,
    applied,
    report: applied.report,
    change,
    openPage,
    showAllPages,
    retry: () => setRetryCount((value) => value + 1),
  };
}
