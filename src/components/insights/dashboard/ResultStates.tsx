import type { LoadStatus } from '../report/loader';
import { reportFailureTitle } from './format';

function LoadingState() {
  return (
    <div className="insights-state">
      <span className="insights-loading" aria-hidden="true" />
      <h2>
        <output aria-describedby="insights-loading-detail">
          Loading click data
        </output>
      </h2>
      <p id="insights-loading-detail">
        Updating the report for your selected filters.
      </p>
    </div>
  );
}

function FailureState({
  status,
  onRetry,
}: Readonly<{ status: LoadStatus; onRetry: () => void }>) {
  return (
    <div className="insights-state" role="alert">
      <p className="insights-eyebrow">Report unavailable</p>
      <h2>{reportFailureTitle(status)}</h2>
      <p>
        {status === 'denied'
          ? 'Sign in with the authorized owner account, then reload this page.'
          : 'No counts are shown while the report is unavailable. Try loading the selected filters again.'}
      </p>
      <button className="insights-primary" onClick={onRetry}>
        Retry report
      </button>
    </div>
  );
}

/** Loading and failure states shown in place of the report. */
export function ResultStates({
  status,
  onRetry,
}: Readonly<{ status: LoadStatus; onRetry: () => void }>) {
  if (status === 'loading') return <LoadingState />;
  if (['unavailable', 'denied', 'invalid'].includes(status))
    return <FailureState status={status} onRetry={onRetry} />;
  return null;
}
