import type { FrameWindow } from './types';

const OBSERVED_ATTRIBUTES = [
  'class',
  'style',
  'hidden',
  'inert',
  'aria-hidden',
  'data-heatmap-state',
  'data-heatmap-cards',
  'data-heatmap-layout',
];
const REDRAW_EVENTS = [
  'scroll',
  'resize',
  'transitionrun',
  'transitionend',
  'animationstart',
  'animationend',
  'load',
];

/** Observe the iframe DOM and schedule redraws; overlay mutations never feed the observer. */
export function observeFrame(
  doc: Document,
  win: FrameWindow,
  layer: HTMLElement,
  schedule: () => void
): () => void {
  const mutation = new win.MutationObserver((records) => {
    const external = records.some(
      (record) => record.target !== layer && !layer.contains(record.target)
    );
    if (external) schedule();
  });
  mutation.observe(doc.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: OBSERVED_ATTRIBUTES,
  });

  const resize = new win.ResizeObserver(schedule);
  resize.observe(doc.documentElement);
  resize.observe(doc.body);
  for (const target of doc.querySelectorAll('[data-heatmap-target]'))
    resize.observe(target);

  for (const name of REDRAW_EVENTS) win.addEventListener(name, schedule, true);
  void doc.fonts?.ready.then(schedule);

  return () => {
    mutation.disconnect();
    resize.disconnect();
    for (const name of REDRAW_EVENTS)
      win.removeEventListener(name, schedule, true);
  };
}
