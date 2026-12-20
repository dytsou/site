import { getHeatmapPage } from '../../../../shared/heatmap-contract';

const PREVIEW_PARAM = 'heatmap-preview';
const BLOCKED_EVENTS = [
  'click',
  'auxclick',
  'contextmenu',
  'keydown',
  'submit',
];
const KEYS = new Set(['Enter', ' ']);
const SAFE_ACTIONS = new Set(['toggle', 'slide']);

/** True for a window showing a real page inside the preview iframe. */
export function isPreviewLocation(win: Window): boolean {
  return new URLSearchParams(win.location.search)
    .getAll(PREVIEW_PARAM)
    .includes('1');
}

/** Toggle and slide buttons keep their normal handlers inside the preview. */
function isSafeControl(event: Event, control: HTMLElement | null): boolean {
  return (
    control?.tagName === 'BUTTON' &&
    SAFE_ACTIONS.has(control.dataset.heatmapPreviewAction ?? '') &&
    event.type !== 'submit'
  );
}

function shouldBlock(event: Event): boolean {
  if (event.type === 'keydown' && !KEYS.has((event as KeyboardEvent).key))
    return false;
  const target = event.target as Element | null;
  const control = target?.closest?.(
    'a, button, form, [role="link"], [role="button"]'
  ) as HTMLElement | null;
  if (event.type !== 'submit' && !control) return false;
  return !isSafeControl(event, control);
}

/** No navigation in a real-page preview. Authored safe buttons keep their normal React/native handlers. */
export function installPreviewNavigation(
  doc: Document,
  win: Window
): () => void {
  if (!getHeatmapPage(win.location.pathname) || !isPreviewLocation(win))
    return () => {};
  const block = (event: Event) => {
    if (!shouldBlock(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  for (const name of BLOCKED_EVENTS) doc.addEventListener(name, block, true);
  return () => {
    for (const name of BLOCKED_EVENTS)
      doc.removeEventListener(name, block, true);
  };
}
