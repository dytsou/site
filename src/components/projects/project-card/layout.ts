const PREVIEW_COUNT = 5;

function previewOf(items: string[], isExpanded: boolean): string[] {
  return isExpanded ? items : items.slice(0, PREVIEW_COUNT);
}

/** Visible chips and toggle placement. The tags row carries the toggle when it has tags. */
export function technologyLayout(
  technologies: string[],
  tags: string[],
  isExpanded: boolean
) {
  const visibleTechnologies = previewOf(technologies, isExpanded);
  const visibleTags = previewOf(tags, isExpanded);
  const hasMore =
    technologies.length > PREVIEW_COUNT || tags.length > PREVIEW_COUNT;
  const tagsRowHasToggle = visibleTags.length > 0;
  return {
    visibleTechnologies,
    visibleTags,
    hiddenCount:
      Math.max(0, technologies.length - PREVIEW_COUNT) +
      Math.max(0, tags.length - PREVIEW_COUNT),
    showExpand: hasMore && !isExpanded,
    showCollapse: hasMore && isExpanded,
    tagsRowHasToggle,
    techRowHasToggle: !tagsRowHasToggle && visibleTechnologies.length > 0,
  };
}

export type TechnologyLayout = ReturnType<typeof technologyLayout>;
