import { useEffect, useState } from 'react';
import { cardsPerSlideForWidth } from './slides';

/** Cards per slide for the current viewport; 1 until hydration measures the window. */
export function useViewportCards(): number {
  // ponytail: always 1 on SSR/first paint; useEffect sets viewport-aware layout after hydration.
  const [cardsPerSlide, setCardsPerSlide] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      setCardsPerSlide(cardsPerSlideForWidth(globalThis.window.innerWidth));
    };

    handleResize();
    globalThis.window.addEventListener('resize', handleResize);
    return () => globalThis.window.removeEventListener('resize', handleResize);
  }, []);

  return cardsPerSlide;
}
