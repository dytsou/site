import { formatNumber, formatShare } from './format';
import type { Report } from './types';

function TargetRows({ targets }: Readonly<{ targets: Report['targets'] }>) {
  return (
    <tbody>
      {targets.map((item) => (
        <tr key={item.target}>
          <th scope="row">{item.label}</th>
          <td>{formatNumber(item.count)}</td>
          <td>{formatShare(item.share)}</td>
        </tr>
      ))}
    </tbody>
  );
}

export function TargetTable({
  targets,
}: Readonly<{ targets: Report['targets'] }>) {
  return (
    <section className="insights-panel">
      <div className="insights-section-heading">
        <div>
          <h2>Most used targets</h2>
          <p>
            All recorded clicks, including keyboard clicks and points omitted
            from the preview.
          </p>
        </div>
        <span>02 / Compare</span>
      </div>
      <div className="insights-table-scroll">
        <table>
          <caption className="insights-sr-only">
            Ranked target counts and share of recorded page clicks
          </caption>
          <thead>
            <tr>
              <th scope="col">Target</th>
              <th scope="col">Clicks</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <TargetRows targets={targets} />
        </table>
        {!targets.length && (
          <p className="insights-table-empty">
            No targets recorded for these filters.
          </p>
        )}
      </div>
    </section>
  );
}
