import { formatNumber } from './format';
import type { OmittedKey, Summary } from './types';

const MESSAGES: [OmittedKey, string][] = [
  ['layout', 'come from an older layout and cannot be placed on this page'],
  ['viewport', 'belong to another screen size or carousel grouping'],
  ['theme', 'belong to another color theme'],
  ['state', 'belong to another menu, expansion, or carousel state'],
  ['target', 'belong to a target that is no longer on this page'],
  [
    'hidden',
    'belong to a hidden target or a point outside the visible preview',
  ],
];

function OmittedList({ summary }: Readonly<{ summary: Summary }>) {
  return (
    <ul>
      {MESSAGES.filter(([key]) => summary.omitted[key] > 0).map(
        ([key, message]) => (
          <li key={key}>
            {formatNumber(summary.omitted[key])} pointer clicks {message}.
          </li>
        )
      )}
    </ul>
  );
}

/** Live counts, omitted-click reasons, and the sampling note for the preview. */
export function PreviewStatus({
  failed,
  ready,
  sampled,
  summary,
  onReload,
}: Readonly<{
  failed: boolean;
  ready: boolean;
  sampled: boolean;
  summary: Summary | null;
  onReload: () => void;
}>) {
  return (
    <div className="insights-overlay-status" aria-live="polite">
      {failed && ready ? (
        <p>
          Page preview unavailable. Target counts are still available.{' '}
          <button onClick={onReload}>Reload preview</button>
        </p>
      ) : (
        <p>
          <strong>{summary ? formatNumber(summary.plotted) : '…'}</strong>{' '}
          {sampled ? 'estimated pointer clicks' : 'pointer clicks'} shown in the
          current view. Keyboard activity contributes to target counts only.
        </p>
      )}
      {summary && <OmittedList summary={summary} />}
      <p>
        Target counts below include keyboard activity and clicks that cannot be
        drawn here. Intensity is relative to the visible points.{' '}
        {sampled &&
          'Target counts and spatial points are sampled separately; their estimates may differ.'}
      </p>
    </div>
  );
}
