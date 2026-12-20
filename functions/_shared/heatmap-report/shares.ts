import {
  HEATMAP_PAGES,
  getHeatmapTarget,
} from '../../../shared/heatmap-contract';
import type { AggregateRow, HeatmapReport, ReportRow } from './types';

export function withoutSampled(row: AggregateRow): ReportRow {
  const { sampled: _sampled, ...values } = row;
  return values;
}

export function pageShares(
  primary: AggregateRow[],
  total: number
): HeatmapReport['pages'] {
  return HEATMAP_PAGES.map(({ path: page, label }) => {
    const count = primary.find((row) => row.page === page)?.count ?? 0;
    return { page, label, count, share: total ? count / total : 0 };
  });
}

export function targetShares(
  primary: AggregateRow[],
  total: number,
  page: string
): HeatmapReport['targets'] {
  return primary
    .map((row) => {
      const target = String(row.target);
      return {
        target,
        label: getHeatmapTarget(page, target)?.label ?? target,
        count: row.count,
        share: total ? row.count / total : 0,
      };
    })
    .sort((a, b) => b.count - a.count || a.target.localeCompare(b.target));
}
