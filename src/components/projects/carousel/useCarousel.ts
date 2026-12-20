import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import type { Project } from '../../../types/projects';
import { groupSlides, slideForKey } from './slides';
import { useViewportCards } from './viewport';

/** Carousel state: viewport-aware card count, clamped current slide and navigation handlers. */
export function useCarousel(projects: Project[]) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselId = useId();
  const cardsPerSlide = useViewportCards();

  const slides = useMemo(
    () => groupSlides(projects, cardsPerSlide),
    [projects, cardsPerSlide]
  );
  const slideCount = slides.length;
  const current = Math.min(currentSlide, Math.max(slideCount - 1, 0));

  const goToSlide = (index: number) =>
    setCurrentSlide(Math.max(0, Math.min(index, slideCount - 1)));
  const nextSlide = () => setCurrentSlide((current + 1) % slideCount);
  const prevSlide = () =>
    setCurrentSlide((current - 1 + slideCount) % slideCount);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const target = slideForKey(event.key, current, slideCount);
    if (target === null) return;
    event.preventDefault();
    goToSlide(target);
  };

  return {
    slides,
    slideCount,
    cardsPerSlide,
    current,
    carouselId,
    goToSlide,
    nextSlide,
    prevSlide,
    handleKeyDown,
  };
}
