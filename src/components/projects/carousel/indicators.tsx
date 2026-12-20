import type { KeyboardEvent } from 'react';

type KeyHandler = (event: KeyboardEvent<HTMLButtonElement>) => void;

interface IndicatorsProps {
  totalSlides: number;
  currentSlide: number;
  onGoToSlide: (index: number) => void;
  onKeyDown?: KeyHandler;
  carouselId: string;
}

export function SlideIndicators({
  totalSlides,
  currentSlide,
  onGoToSlide,
  onKeyDown,
  carouselId,
}: Readonly<IndicatorsProps>) {
  return (
    <fieldset className="carousel-indicators">
      <legend className="sr-only">Choose a slide</legend>
      {Array.from({ length: totalSlides }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onGoToSlide(index)}
          data-heatmap-target={`carousel.slide-${index}`}
          data-heatmap-preview-action="slide"
          onKeyDown={onKeyDown}
          className={`carousel-indicator ${
            index === currentSlide
              ? 'carousel-indicator-active'
              : 'carousel-indicator-inactive'
          }`}
          aria-label={`Show slide ${index + 1} of ${totalSlides}`}
          aria-controls={`${carouselId}-slide-${index + 1}`}
          aria-current={index === currentSlide ? 'page' : undefined}
        />
      ))}
    </fieldset>
  );
}

/** Page count and indicators, shown between the two arrow buttons. */
export function SlideStatus(props: Readonly<IndicatorsProps>) {
  const { currentSlide, totalSlides } = props;
  return (
    <div className="carousel-navigation-status">
      <span className="carousel-page-count" aria-hidden="true">
        {String(currentSlide + 1).padStart(2, '0')} /{' '}
        {String(totalSlides).padStart(2, '0')}
      </span>
      <SlideIndicators {...props} />
    </div>
  );
}
