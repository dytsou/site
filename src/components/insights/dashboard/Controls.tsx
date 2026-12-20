import { PREVIEWS, screenName } from './format';
import type { Filters } from './types';

type Change = (patch: Partial<Filters>) => void;

export function Breadcrumb({
  mode,
  pageLabel,
  onAllPages,
}: Readonly<{
  mode: Filters['mode'];
  pageLabel: string | undefined;
  onAllPages: () => void;
}>) {
  if (mode !== 'page') return <strong>All pages</strong>;
  return (
    <>
      <button onClick={onAllPages}>← All pages</button>
      <span aria-hidden="true">/</span>
      <strong>{pageLabel}</strong>
    </>
  );
}

function RangeSelect({
  range,
  onChange,
}: Readonly<{ range: Filters['range']; onChange: Change }>) {
  return (
    <label>
      <span>Date range</span>
      <select
        value={range}
        onChange={(event) =>
          onChange({ range: event.target.value as Filters['range'] })
        }
      >
        <option value="7d">Last 7 days</option>
        <option value="30d">Last 30 days</option>
        <option value="90d">Last 90 days</option>
      </select>
    </label>
  );
}

function ViewportSelect({
  viewport,
  onChange,
}: Readonly<{ viewport: Filters['viewport']; onChange: Change }>) {
  return (
    <label>
      <span>Visitor screen size</span>
      <select
        value={viewport}
        onChange={(event) =>
          onChange({ viewport: event.target.value as Filters['viewport'] })
        }
      >
        <option value="all">All screen sizes</option>
        {PREVIEWS.map((item) => (
          <option key={item.band} value={item.band}>
            {screenName(item.band)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FilterFields({
  filters,
  onChange,
}: Readonly<{ filters: Filters; onChange: Change }>) {
  return (
    <div className="insights-filter-fields">
      <RangeSelect range={filters.range} onChange={onChange} />
      <ViewportSelect viewport={filters.viewport} onChange={onChange} />
    </div>
  );
}
