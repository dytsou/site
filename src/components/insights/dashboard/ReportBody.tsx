import type { RefObject } from 'react';
import {
  ContextNote,
  EmptyNotice,
  MetricCards,
  ReportHeading,
} from './Metrics';
import { DailyActivity } from './DailyActivity';
import { PageTable } from './PageTable';
import { Preview } from './Preview';
import { TargetTable } from './TargetTable';
import type { Band, Filters, Report, Theme } from './types';

interface DetailProps {
  report: Report;
  filters: Filters;
  band: Band;
  theme: Theme;
  onBand: (band: Band) => void;
  onTheme: (theme: Theme) => void;
  onOpenPage: (page: string) => void;
}

/** The overview page table, or the single-page preview with its target table. */
function ReportDetails({
  report,
  filters,
  band,
  theme,
  onBand,
  onTheme,
  onOpenPage,
}: Readonly<DetailProps>) {
  if (filters.mode === 'overview')
    return <PageTable pages={report.pages} onOpen={onOpenPage} />;
  return (
    <>
      <Preview
        key={`${filters.page}:${filters.range}:${filters.viewport}`}
        report={report}
        band={band}
        theme={theme}
        onBand={onBand}
        onTheme={onTheme}
      />
      <TargetTable targets={report.targets} />
    </>
  );
}

interface ReportBodyProps extends DetailProps {
  pageLabel: string | undefined;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

/** The loaded report: headline numbers, then the details for the selected mode. */
export function ReportBody({
  pageLabel,
  headingRef,
  ...rest
}: Readonly<ReportBodyProps>) {
  const { report, filters } = rest;
  return (
    <>
      <ReportHeading
        mode={filters.mode}
        pageLabel={pageLabel}
        report={report}
        headingRef={headingRef}
      />
      {report.sampled && (
        <output className="insights-notice">
          Estimated totals · Cloudflare sampled this data. Counts and shares use
          sampling weights.
        </output>
      )}
      <MetricCards report={report} filters={filters} />
      <ContextNote report={report} />
      <EmptyNotice status={report.status} />
      <ReportDetails {...rest} />
      {report.days.length > 0 && <DailyActivity report={report} />}
    </>
  );
}
