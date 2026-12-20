export interface DailyRow {
  date: string;
  count: number;
}

const DAY_MS = 86_400_000;
const MAX_SPAN_DAYS = 90;

/** Calendar days stay in chronological slots even when the aggregate has no row for a zero-click day. */
export function fillReportDays(
  window: { start: string; end: string },
  rows: DailyRow[]
): DailyRow[] {
  const start = Date.parse(`${window.start.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${window.end.slice(0, 10)}T00:00:00Z`);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end < start ||
    end - start > MAX_SPAN_DAYS * DAY_MS
  )
    throw new TypeError('Invalid report window');
  const counts = new Map(rows.map((row) => [row.date, row.count]));
  const days: DailyRow[] = [];
  for (let time = start; time <= end; time += DAY_MS) {
    const date = new Date(time).toISOString().slice(0, 10);
    days.push({ date, count: counts.get(date) ?? 0 });
  }
  return days;
}
