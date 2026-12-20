import { fillReportDays } from '../report/loader';
import { formatDate, formatNumber } from './format';
import type { Report } from './types';

type Day = { date: string; count: number };

function DailyBars({ days }: Readonly<{ days: Day[] }>) {
  const max = Math.max(1, ...days.map((day) => day.count));
  return (
    <div className="insights-bars" aria-hidden="true">
      {days.map((day) => (
        <div
          key={day.date}
          title={`${day.date}: ${formatNumber(day.count)} clicks`}
          style={{
            height: `${day.count ? Math.max(3, (day.count / max) * 100) : 0}%`,
          }}
        />
      ))}
    </div>
  );
}

function DailyTable({ days }: Readonly<{ days: Day[] }>) {
  return (
    <div className="insights-table-scroll">
      <table>
        <caption className="insights-sr-only">
          Daily recorded clicks in UTC
        </caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Clicks</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{day.date}</th>
              <td>{formatNumber(day.count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Daily bars with a table of the same counts, one slot per calendar day. */
export function DailyActivity({ report }: Readonly<{ report: Report }>) {
  const days = fillReportDays(report.window, report.days);
  return (
    <section className="insights-panel insights-activity">
      <div className="insights-section-heading">
        <h2>Clicks over time</h2>
        <span>UTC dates</span>
      </div>
      <DailyBars days={days} />
      <div className="insights-chart-labels">
        <span>{formatDate(report.window.start)}</span>
        <span>{formatDate(report.window.end)}</span>
      </div>
      <details className="insights-daily-details">
        <summary>View daily counts</summary>
        <DailyTable days={days} />
      </details>
    </section>
  );
}
