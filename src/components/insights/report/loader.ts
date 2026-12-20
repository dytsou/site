import { validateReportFilters } from '../../../../shared/heatmap-contract';

export { fillReportDays } from './days';
export type { DailyRow } from './days';

export interface FilterShape {
  mode: string;
  range: string;
  viewport: string;
  page?: string;
}

export type LoadStatus =
  'loading' | 'ready' | 'empty' | 'denied' | 'invalid' | 'unavailable';

export interface Publication {
  status: LoadStatus;
  filters: FilterShape;
  report?: Record<string, unknown>;
}

type Publish = (publication: Publication) => void;
type ValidReport = Record<string, unknown> & { status: 'ready' | 'empty' };

const LIST_KEYS = ['pages', 'targets', 'cells', 'days'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sameReportFilters(
  a: FilterShape | undefined,
  b: unknown
): boolean {
  if (!a || !isRecord(b)) return false;
  if (a.mode !== b.mode || a.range !== b.range || a.viewport !== b.viewport)
    return false;
  return a.mode !== 'page' || a.page === b.page;
}

function failureStatus(status: number): LoadStatus {
  if (status === 403) return 'denied';
  if (status === 400) return 'invalid';
  return 'unavailable';
}

/** Totals and list fields have the shapes the UI reads. */
function hasReportShape(report: Record<string, unknown>): boolean {
  const { total } = report;
  return (
    typeof total === 'number' &&
    Number.isFinite(total) &&
    total >= 0 &&
    LIST_KEYS.every((key) => Array.isArray(report[key]))
  );
}

/** Structural check of a report payload before it reaches the UI. */
function isValidReport(
  report: unknown,
  filters: FilterShape
): report is ValidReport {
  if (!isRecord(report)) return false;
  return (
    sameReportFilters(filters, report.filters) &&
    (report.status === 'ready' || report.status === 'empty') &&
    hasReportShape(report) &&
    Boolean(report.window) &&
    Boolean(report.pageViews)
  );
}

function reportUrl(filters: FilterShape): string {
  const params = Object.entries(filters).map(([key, value]) => [
    key,
    String(value),
  ]);
  return `/api/insights/report?${new URLSearchParams(params)}`;
}

/** Clear data before every request; abort is an optimization, sequence + applied filters are the correctness boundary. */
export function createReportLoader(fetchImpl: typeof fetch, publish: Publish) {
  let sequence = 0;
  let controller: AbortController | undefined;

  return {
    async load(input: unknown): Promise<void> {
      const filters = validateReportFilters(input);
      const current = ++sequence;
      controller?.abort();
      controller = new AbortController();
      publish({ status: 'loading', filters });
      try {
        const response = await fetchImpl(reportUrl(filters), {
          credentials: 'same-origin',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
        });
        if (current !== sequence) return;
        if (!response.ok) {
          publish({ status: failureStatus(response.status), filters });
          return;
        }
        const report: unknown = await response.json();
        if (current !== sequence) return;
        if (!isValidReport(report, filters)) throw new Error('Invalid report');
        publish({ status: report.status, filters, report });
      } catch {
        if (current === sequence) publish({ status: 'unavailable', filters });
      }
    },
    cancel(): void {
      ++sequence;
      controller?.abort();
    },
  };
}
