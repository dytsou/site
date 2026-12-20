import type { Clip } from '../types';

export type Measurement = { style: CSSStyleDeclaration; bounds: DOMRect };
export type Measure = (element: Element) => Measurement;

const CLIPPING = /hidden|clip|auto|scroll/;

/** Caches computed style and bounds per element for one read pass. */
export function measurer(win: Window): Measure {
  const cache = new Map<Element, Measurement>();
  return (element) => {
    let entry = cache.get(element);
    if (!entry) {
      entry = {
        style: win.getComputedStyle(element),
        bounds: element.getBoundingClientRect(),
      };
      cache.set(element, entry);
    }
    return entry;
  };
}

export function isHiddenStyle(style: CSSStyleDeclaration): boolean {
  return (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.visibility === 'collapse' ||
    Number(style.opacity) === 0
  );
}

/** Visibility and the clip rectangle contributed by clipping ancestors. */
export function scanAncestors(
  element: Element,
  measure: Measure,
  width: number,
  height: number
): { visible: boolean; clip: Clip } {
  const clip: Clip = { left: 0, top: 0, right: width, bottom: height };
  let visible = true;
  for (
    let ancestor: Element | null = element;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    const { style, bounds } = measure(ancestor);
    if (isHiddenStyle(style)) visible = false;
    if (ancestor === element) continue;
    if (CLIPPING.test(style.overflowX)) {
      clip.left = Math.max(clip.left, bounds.left);
      clip.right = Math.min(clip.right, bounds.right);
    }
    if (CLIPPING.test(style.overflowY)) {
      clip.top = Math.max(clip.top, bounds.top);
      clip.bottom = Math.min(clip.bottom, bounds.bottom);
    }
  }
  return { visible, clip };
}
