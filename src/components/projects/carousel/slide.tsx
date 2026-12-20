import type { Project } from '../../../types/projects';
import { ProjectCard } from '../project-card/ProjectCard';
import { getProjectIconAndColors } from '../ProjectIconUtils';

const CARD_STYLES = [
  'card-style-primary',
  'card-style-secondary',
  'card-style-tertiary',
];

interface CarouselSlideProps {
  projects: Project[];
  slideIndex: number;
  slideCount: number;
  cardsPerSlide: number;
  active: boolean;
  carouselId: string;
}

function slideStyle(
  isSingleColumn: boolean,
  cardsPerSlide: number,
  projectCount: number
) {
  if (isSingleColumn) return undefined;
  return {
    gridTemplateColumns: `repeat(${Math.min(cardsPerSlide, projectCount)}, minmax(0, 1fr))`,
  };
}

function SlideCards({
  projects,
  slideIndex,
  cardsPerSlide,
  isSingleColumn,
}: Readonly<{
  projects: Project[];
  slideIndex: number;
  cardsPerSlide: number;
  isSingleColumn: boolean;
}>) {
  return projects.map((project, projectIdx) => {
    const globalIndex = slideIndex * cardsPerSlide + projectIdx;
    return (
      <ProjectCard
        key={project.id}
        project={project}
        projectIndex={globalIndex}
        heatmapSlide={slideIndex}
        cardStyle={CARD_STYLES[globalIndex % CARD_STYLES.length]}
        isMobile={isSingleColumn}
        getProjectIconAndColors={getProjectIconAndColors}
      />
    );
  });
}

/** One slide: its cards, laid out in a single column on narrow viewports. */
export function CarouselSlide({
  projects,
  slideIndex,
  slideCount,
  cardsPerSlide,
  active,
  carouselId,
}: Readonly<CarouselSlideProps>) {
  const isSingleColumn = cardsPerSlide === 1;
  return (
    <section
      id={`${carouselId}-slide-${slideIndex + 1}`}
      className="carousel-slide"
      aria-roledescription="slide"
      aria-label={`${slideIndex + 1} of ${slideCount}`}
      aria-hidden={!active}
      inert={!active || undefined}
    >
      <div
        className={`carousel-slide-content ${isSingleColumn ? 'single-column' : 'multi-column'}`}
        style={slideStyle(isSingleColumn, cardsPerSlide, projects.length)}
      >
        <SlideCards
          projects={projects}
          slideIndex={slideIndex}
          cardsPerSlide={cardsPerSlide}
          isSingleColumn={isSingleColumn}
        />
      </div>
    </section>
  );
}
