import type { RefObject } from 'react';
import { PreviewStatus } from './PreviewStatus';
import type { PreviewFrameState } from './usePreviewFrame';

function PreviewFrameElement({
  iframe,
  frame,
  label,
  width,
}: Readonly<{
  iframe: RefObject<HTMLIFrameElement | null>;
  frame: PreviewFrameState;
  label: string;
  width: number;
}>) {
  return (
    <section
      className="insights-preview-scroll"
      aria-label={`${label} page preview at ${width} pixels`}
      aria-describedby="preview-scroll-help"
      tabIndex={0} // NOSONAR: Keyboard focus enables scrolling this overflow region.
    >
      <iframe
        key={frame.previewKey}
        ref={iframe}
        title={`${label} heatmap preview`}
        src={`${frame.page}?heatmap-preview=1`}
        width={width}
        height="720"
        sandbox="allow-same-origin allow-scripts"
        onLoad={() => {
          frame.setFailed(false);
          frame.setSummary(null);
          frame.setLoaded(frame.previewKey);
        }}
      />
    </section>
  );
}

/** The scrollable iframe region and the live status below it. */
export function PreviewStage({
  iframe,
  frame,
  label,
  width,
  sampled,
}: Readonly<{
  iframe: RefObject<HTMLIFrameElement | null>;
  frame: PreviewFrameState;
  label: string;
  width: number;
  sampled: boolean;
}>) {
  return (
    <>
      <p id="preview-scroll-help" className="insights-preview-help">
        {width} px preview. Scroll inside the page to inspect more targets;
        scroll this frame horizontally on smaller screens.
      </p>
      <PreviewFrameElement
        iframe={iframe}
        frame={frame}
        label={label}
        width={width}
      />
      <PreviewStatus
        failed={frame.failed}
        ready={frame.loaded === frame.previewKey}
        sampled={sampled}
        summary={frame.shownSummary}
        onReload={frame.reload}
      />
    </>
  );
}
