import { Breadcrumb, FilterFields } from './dashboard/Controls';
import { DashboardHeader } from './dashboard/Header';
import { ReportBody } from './dashboard/ReportBody';
import { ResultStates } from './dashboard/ResultStates';
import { useDashboard } from './dashboard/useDashboard';
import './ClickInsights.css';

/** Owner dashboard: report filters, headline numbers, and the page or target heatmap views. */
export function ClickInsights() {
  const view = useDashboard();
  const { filters, applied, report } = view;
  return (
    <div className="insights" data-insights-status={applied.status}>
      <DashboardHeader />
      <div className="insights-controls">
        <div className="insights-breadcrumb">
          <Breadcrumb
            mode={filters.mode}
            pageLabel={view.pageLabel}
            onAllPages={view.showAllPages}
          />
        </div>
        <FilterFields filters={filters} onChange={view.change} />
      </div>
      <div
        className="insights-results"
        aria-busy={applied.status === 'loading'}
      >
        <ResultStates status={applied.status} onRetry={view.retry} />
        {report && (
          <ReportBody
            report={report}
            filters={filters}
            pageLabel={view.pageLabel}
            band={view.band}
            theme={view.theme}
            onBand={view.setPreviewBand}
            onTheme={view.setTheme}
            onOpenPage={view.openPage}
            headingRef={view.pageHeading}
          />
        )}
      </div>
    </div>
  );
}
