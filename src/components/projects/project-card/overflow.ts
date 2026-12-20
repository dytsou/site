import { useEffect, useState, type RefObject } from 'react';

const COLLAPSED_CLASS = 'project-description-collapsed';

/** Overflow is measured while collapsed, so an expanded description is briefly re-clamped. */
function measureOverflow(element: HTMLElement, expanded: boolean): boolean {
  if (!expanded) return element.scrollHeight > element.clientHeight;
  element.classList.add(COLLAPSED_CLASS);
  const overflow = element.scrollHeight > element.clientHeight;
  element.classList.remove(COLLAPSED_CLASS);
  return overflow;
}

/** Whether the description needs a "See more" toggle at the current width. */
export function useOverflowToggle(
  ref: RefObject<HTMLParagraphElement | null>,
  expanded: boolean,
  description: string
): boolean {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    const measure = () => {
      const element = ref.current;
      if (element) setShouldShow(measureOverflow(element, expanded));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [ref, description, expanded]);

  return shouldShow;
}
