import type { KeyboardEvent } from 'react';
import { ArrowButton } from './arrow';
import { SlideStatus } from './indicators';
import './ProjectCarousel.css';

interface CarouselControlsProps {
  onPrev: () => void;
  onNext: () => void;
  currentSlide: number;
  totalSlides: number;
  onGoToSlide: (index: number) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  carouselId: string;
}

export function CarouselControls({
  onPrev,
  onNext,
  currentSlide,
  totalSlides,
  onGoToSlide,
  onKeyDown,
  carouselId,
}: Readonly<CarouselControlsProps>) {
  if (totalSlides <= 1) return null;

  const previousSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  const nextSlide = (currentSlide + 1) % totalSlides;

  return (
    <nav
      className="carousel-navigation"
      aria-label="Project carousel navigation"
    >
      <ArrowButton
        direction="prev"
        onClick={onPrev}
        onKeyDown={onKeyDown}
        controls={`${carouselId}-slide-${previousSlide + 1}`}
      />
      <SlideStatus
        totalSlides={totalSlides}
        currentSlide={currentSlide}
        onGoToSlide={onGoToSlide}
        onKeyDown={onKeyDown}
        carouselId={carouselId}
      />
      <ArrowButton
        direction="next"
        onClick={onNext}
        onKeyDown={onKeyDown}
        controls={`${carouselId}-slide-${nextSlide + 1}`}
      />
    </nav>
  );
}
