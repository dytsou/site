import { useRef, useState } from 'react';
import { HEATMAP_PROJECTS } from '../../../../shared/heatmap-contract';
import type { Project } from '../../../types/projects';
import { useOverflowToggle } from './overflow';

function toggleIndex(prev: Set<number>, index: number): Set<number> {
  const next = new Set(prev);
  if (next.has(index)) next.delete(index);
  else next.add(index);
  return next;
}

/** Expansion state, overflow measurement and heatmap key for one project card. */
export function useProjectCard(project: Project, projectIndex: number) {
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<number>>(
    () => new Set()
  );
  const [expandedTags, setExpandedTags] = useState<Set<number>>(
    () => new Set()
  );
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);
  const isDescriptionExpanded = expandedDescriptions.has(projectIndex);
  const isTagsExpanded = expandedTags.has(projectIndex);
  const shouldShowToggle = useOverflowToggle(
    descriptionRef,
    isDescriptionExpanded,
    project.description
  );
  const heatmapKey = HEATMAP_PROJECTS.find(
    ({ sourceId }) => sourceId === project.id
  )?.key;

  return {
    descriptionRef,
    heatmapKey,
    isDescriptionExpanded,
    isTagsExpanded,
    shouldShowToggle,
    toggleDescription: () =>
      setExpandedDescriptions((prev) => toggleIndex(prev, projectIndex)),
    toggleTags: () =>
      setExpandedTags((prev) => toggleIndex(prev, projectIndex)),
  };
}
