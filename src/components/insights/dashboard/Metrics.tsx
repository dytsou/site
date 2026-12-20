import type { RefObject } from 'react';
import { formatDate, formatNumber, screenName } from './format';
import type { Filters, Report } from './types';

export function ReportHeading({
  mode,
  pageLabel,
  report,
  headingRef,
}: Readonly<{
  mode: Filters['mode'];
  pageLabel: string | undefined;
  report: Report;
  headingRef: RefObject<HTMLHeadingElement | null>;
}>) {
  return (
    <div className="insights-report-heading">
      <h2 ref={headingRef} tabIndex={-1}>
        {mode === 'page' ? `${pageLabel} clicks` : 'Click overview'}
      </h2>
      <span>
        {formatDate(report.window.start)} – {formatDate(report.window.end)} ·
        UTC
      </span>
    </div>
  );
}

function viewportNote(filters: Filters): string {
  if (filters.viewport === 'all') return 'Across all visitor screen sizes';
  return `From ${screenName(filters.viewport).toLowerCase()} screens`;
}

function pageViewsValue(report: Report): string {
  if (report.pageViews.status === 'unavailable') return 'Unavailable';
  return formatNumber(report.pageViews.total ?? 0);
}

/** Headline counts for the current filters, including the separate page-view context. */
export function MetricCards({
  report,
  filters,
}: Readonly<{ report: Report; filters: Filters }>) {
  const overview = filters.mode === 'overview';
  const withClicks = report.pages.filter((item) => item.count > 0).length;
  return (
    <div className="insights-metrics">
      <section className="insights-metric">
        <h3>
          {report.sampled ? 'Estimated recorded clicks' : 'Recorded clicks'}
        </h3>
        <strong data-insights-total>{formatNumber(report.total)}</strong>
        <p>{viewportNote(filters)}</p>
      </section>
      <section className="insights-metric">
        <h3>{overview ? 'Pages with clicks' : 'Targets with clicks'}</h3>
        <strong>{overview ? withClicks : report.targets.length}</strong>
        <p>
          {overview
            ? 'Select a page below to explore'
            : 'Including target-only keyboard activity'}
        </p>
      </section>
      <section className="insights-metric insights-context">
        <h3>Page views</h3>
        <strong>{pageViewsValue(report)}</strong>
        <p>
          Cloudflare Web Analytics · separate context
          {report.pageViews.host ? ` for ${report.pageViews.host}` : ''}
        </p>
      </section>
    </div>
  );
}

export function ContextNote({ report }: Readonly<{ report: Report }>) {
  return (
    <p className="insights-context-note">
      Clicks count actions, including repeated clicks. Page views describe a
      separate audience measurement; they are not a conversion rate.{' '}
      {report.pageViews.status === 'unavailable' &&
        'Page-view context is not available for these filters.'}
    </p>
  );
}

export function EmptyNotice({
  status,
}: Readonly<{ status: Report['status'] }>) {
  if (status !== 'empty') return null;
  return (
    <div className="insights-state insights-empty">
      <h2>
        <output aria-describedby="insights-empty-detail">
          No recorded clicks in this range.
        </output>
      </h2>
      <p id="insights-empty-detail">
        Choose another date range or screen size to look for activity.
      </p>
    </div>
  );
}
