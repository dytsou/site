import { useEffect, useRef, useState } from 'react';

/** Upward scrolls reveal the nav; downward scrolls past 80px hide it (never with reduced motion or an open menu). */
function nextHeadroom(previous: boolean, y: number, last: number): boolean {
  if (y < 10) return false;
  if (y > last && y > 80) return true;
  if (y < last) return false;
  return previous;
}

export function useNavScrollState(isOpen: boolean) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeadroomHidden, setIsHeadroomHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const reducedMotion = globalThis.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 50);
      setIsHeadroomHidden((previous) =>
        reducedMotion || isOpen
          ? false
          : nextHeadroom(previous, y, lastScrollY.current)
      );
      lastScrollY.current = y;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  return { isScrolled, isHeadroomHidden };
}

export function useBodyScrollLock(isOpen: boolean): void {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);
}
