import { useRef } from 'react';
import { HEATMAP_PAGES } from '../../../../shared/heatmap-contract';
import { PREVIEWS } from './format';
import { PreviewStage } from './PreviewStage';
import { PreviewToolbar } from './PreviewToolbar';
import type { Band, Report, Theme } from './types';
import { usePreviewFrame } from './usePreviewFrame';

interface PreviewProps {
  report: Report;
  band: Band;
  theme: Theme;
  onBand: (band: Band) => void;
  onTheme: (theme: Theme) => void;
}

type Observed = ReturnType<typeof usePreviewFrame>['observed'];

/** Shows the chosen theme in the iframe; the iframe's own class list is the source of truth. */
function applyThemeToFrame(frame: HTMLIFrameElement | null, next: Theme): void {
  const html = frame?.contentDocument?.documentElement;
  html?.classList.remove('light', 'dark');
  html?.classList.add(next);
}

/** The observed theme wins only while the frame still shows the band the toolbar controls. */
function themeFor(observed: Observed, band: Band, theme: Theme): Theme {
  return observed?.band === band ? (observed.theme as Theme) : theme;
}

function PreviewHeading({ label }: Readonly<{ label: string }>) {
  return (
    <div className="insights-section-heading">
      <div>
        <h2 id="preview-heading">{label} heatmap</h2>
        <p>
          Explore the real page. Menus, expansions, and slides work; links stay
          here.
        </p>
      </div>
      <span className="insights-pill">Preview · no collection</span>
    </div>
  );
}

export function Preview({
  report,
  band,
  theme,
  onBand,
  onTheme,
}: Readonly<PreviewProps>) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const frame = usePreviewFrame(iframe, report, band, theme);
  const label =
    HEATMAP_PAGES.find((item) => item.path === frame.page)?.label ?? '';
  const width = PREVIEWS.find((item) => item.band === band)?.width ?? 0;

  const changeTheme = (next: Theme) => {
    applyThemeToFrame(iframe.current, next);
    frame.setObserved(null);
    onTheme(next);
  };

  return (
    <section
      className="insights-panel insights-preview"
      aria-labelledby="preview-heading"
    >
      <PreviewHeading label={label} />
      <PreviewToolbar
        band={band}
        themeValue={themeFor(frame.observed, band, theme)}
        disabled={report.filters.viewport !== 'all'}
        onBand={onBand}
        onTheme={changeTheme}
      />
      <PreviewStage
        iframe={iframe}
        frame={frame}
        label={label}
        width={width}
        sampled={report.sampled}
      />
    </section>
  );
}
