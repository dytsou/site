import type { LoadStatus } from '../report/loader';
import type { Band } from './types';

export const PREVIEWS: { band: Band; label: string; width: number }[] = [
  { band: 'narrow', label: 'Mobile · 390 px', width: 390 },
  { band: 'medium', label: 'Tablet · 800 px', width: 800 },
  { band: 'wide', label: 'Desktop · 1280 px', width: 1280 },
  { band: 'extra-wide', label: 'Large desktop · 1600 px', width: 1600 },
];

export const formatNumber = (value: number) =>
  new Intl.NumberFormat('en-US').format(value);

export const formatShare = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value);

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** Short screen-size name, e.g. "Mobile" for the 390 px band. */
export function screenName(band: Band): string {
  return (
    PREVIEWS.find((item) => item.band === band)?.label.split(' · ')[0] ?? ''
  );
}

export function reportFailureTitle(status: LoadStatus): string {
  if (status === 'denied') return 'This report is private.';
  if (status === 'invalid') return 'These filters could not be applied.';
  return 'Click data is unavailable.';
}
