/** Gestures starting on controls or carousels belong to them, not to page navigation. */
export function isInteractiveTarget(target: HTMLElement): boolean {
  return (
    target.tagName === 'A' ||
    target.tagName === 'BUTTON' ||
    Boolean(
      target.closest(
        'a, button, [role="button"], .carousel-container, .carousel-wrapper'
      )
    )
  );
}
