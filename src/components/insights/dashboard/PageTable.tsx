import { formatNumber, formatShare } from './format';
import type { Report } from './types';

type PageRow = Report['pages'][number];

export function PageTable({
  pages,
  onOpen,
}: Readonly<{ pages: PageRow[]; onOpen: (page: string) => void }>) {
  return (
    <section className="insights-panel">
      <div className="insights-section-heading">
        <div>
          <h2>Choose a page</h2>
          <p>Share of recorded clicks across the selected pages and filters.</p>
        </div>
        <span>01 / Explore</span>
      </div>
      <div className="insights-table-scroll">
        <table className="insights-page-table">
          <caption className="insights-sr-only">
            Recorded clicks by page
          </caption>
          <thead>
            <tr>
              <th scope="col">Page</th>
              <th scope="col">Clicks</th>
              <th scope="col">Share</th>
              <th scope="col">
                <span className="insights-sr-only">Explore</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {[...pages]
              .sort((a, b) => b.count - a.count)
              .map((item) => (
                <PageRowView key={item.page} item={item} onOpen={onOpen} />
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function PageRowView({
  item,
  onOpen,
}: Readonly<{ item: PageRow; onOpen: (page: string) => void }>) {
  return (
    <tr>
      <th scope="row">
        <span>{item.label}</span>
        <small>{item.page}</small>
      </th>
      <td>{formatNumber(item.count)}</td>
      <td>
        <span className="insights-share">
          {formatShare(item.share)}
          <span aria-hidden="true" className="insights-share-track">
            <span style={{ width: `${item.share * 100}%` }} />
          </span>
        </span>
      </td>
      <td>
        <button
          aria-label={`Open ${item.label} heatmap`}
          onClick={() => onOpen(item.page)}
        >
          Open heatmap <span aria-hidden="true">↗</span>
        </button>
      </td>
    </tr>
  );
}
