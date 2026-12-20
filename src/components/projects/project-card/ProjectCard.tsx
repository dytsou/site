import type { ComponentType } from 'react';
import type { Project } from '../../../types/projects';
import './ProjectCard.css';
import { ProjectCardHeader } from './ProjectCardHeader';
import { ProjectDescription } from './ProjectDescription';
import { ProjectTechnologies } from './ProjectTechnologies';
import { ProjectActions } from './ProjectActions';
import { useProjectCard } from './useProjectCard';

type CardState = ReturnType<typeof useProjectCard>;

interface ProjectCardProps {
  project: Project;
  projectIndex: number;
  heatmapSlide?: number;
  cardStyle: string;
  isMobile: boolean;
  getProjectIconAndColors: (project: Project) => {
    Icon: ComponentType<{ className?: string }>;
    iconClass: string;
  };
}

function heatmapStateOf(
  slide: number,
  descriptionOpen: boolean,
  tagsOpen: boolean
): string {
  const description = descriptionOpen ? 'open' : 'closed';
  const tags = tagsOpen ? 'open' : 'closed';
  return `slide-${slide}.description-${description}.tags-${tags}`;
}

function heatmapStateFor(
  card: CardState,
  heatmapSlide?: number
): string | undefined {
  if (!card.heatmapKey || heatmapSlide === undefined) return undefined;
  return heatmapStateOf(
    heatmapSlide,
    card.isDescriptionExpanded,
    card.isTagsExpanded
  );
}

/** Header, description and tags of one card (the left column). */
function ProjectCardMain({
  project,
  card,
  Icon,
  iconClass,
  heatmapTarget,
}: Readonly<{
  project: Project;
  card: CardState;
  Icon: ComponentType<{ className?: string }>;
  iconClass: string;
  heatmapTarget: (action: string) => string | undefined;
}>) {
  return (
    <div className="project-card-main">
      <div>
        <ProjectCardHeader
          Icon={Icon}
          iconClass={iconClass}
          title={project.title}
        />
        <ProjectDescription
          heatmapTarget={heatmapTarget('description')}
          description={project.description}
          descriptionRef={card.descriptionRef}
          isExpanded={card.isDescriptionExpanded}
          shouldShowToggle={card.shouldShowToggle}
          onToggle={card.toggleDescription}
        />
      </div>

      <ProjectTechnologies
        heatmapTarget={heatmapTarget('tags')}
        technologies={project.technologies}
        tags={project.tags}
        isExpanded={card.isTagsExpanded}
        onToggle={card.toggleTags}
      />
    </div>
  );
}

export function ProjectCard({
  project,
  projectIndex,
  heatmapSlide,
  cardStyle,
  isMobile,
  getProjectIconAndColors,
}: Readonly<ProjectCardProps>) {
  const card = useProjectCard(project, projectIndex);
  const { Icon, iconClass } = getProjectIconAndColors(project);
  const { heatmapKey } = card;
  const heatmapState = heatmapStateFor(card, heatmapSlide);
  const heatmapTarget = (action: string) =>
    heatmapKey ? `project.${heatmapKey}.${action}` : undefined;

  return (
    <div
      data-heatmap-state={heatmapState}
      className={`project-card stroke-icon-host ${isMobile ? 'project-card-mobile' : ''} ${cardStyle}`}
    >
      <div className="project-card-content">
        <ProjectCardMain
          project={project}
          card={card}
          Icon={Icon}
          iconClass={iconClass}
          heatmapTarget={heatmapTarget}
        />

        <ProjectActions
          heatmapTarget={heatmapTarget('github')}
          githubUrl={project.github_url}
        />
      </div>
    </div>
  );
}
