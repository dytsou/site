import type { Project } from '../../../types/projects';
import { CarouselControls } from './CarouselControls';
import { CarouselTrack } from './track';
import { useCarousel } from './useCarousel';
import './ProjectCarousel.css';

interface ProjectCarouselProps {
  projects: Project[];
}

export function ProjectCarousel({ projects }: Readonly<ProjectCarouselProps>) {
  const carousel = useCarousel(projects);
  const { slides, slideCount, cardsPerSlide, current, carouselId } = carousel;

  if (slideCount === 0) return null;

  return (
    <div
      className="carousel-container"
      data-heatmap-cards={cardsPerSlide}
      data-heatmap-state={`slide-${current}`}
    >
      <section
        className="carousel-wrapper"
        aria-roledescription="carousel"
        aria-label="Featured projects"
      >
        <CarouselTrack
          slides={slides}
          current={current}
          cardsPerSlide={cardsPerSlide}
          carouselId={carouselId}
        />

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          Showing projects {current + 1} of {slideCount}
        </p>

        <CarouselControls
          onPrev={carousel.prevSlide}
          onNext={carousel.nextSlide}
          currentSlide={current}
          totalSlides={slideCount}
          onGoToSlide={carousel.goToSlide}
          onKeyDown={carousel.handleKeyDown}
          carouselId={carouselId}
        />
      </section>
    </div>
  );
}
