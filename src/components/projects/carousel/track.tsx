import type { Project } from '../../../types/projects';
import { CarouselSlide } from './slide';

interface CarouselTrackProps {
  slides: Project[][];
  current: number;
  cardsPerSlide: number;
  carouselId: string;
}

/** The sliding track: one section per slide, translated to the current one. */
export function CarouselTrack({
  slides,
  current,
  cardsPerSlide,
  carouselId,
}: Readonly<CarouselTrackProps>) {
  return (
    <div className="carousel-track">
      <div
        className="carousel-slides"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slideProjects, slideIndex) => (
          <CarouselSlide
            key={slideProjects.map((project) => project.id).join('/')}
            projects={slideProjects}
            slideIndex={slideIndex}
            slideCount={slides.length}
            cardsPerSlide={cardsPerSlide}
            active={slideIndex === current}
            carouselId={carouselId}
          />
        ))}
      </div>
    </div>
  );
}
