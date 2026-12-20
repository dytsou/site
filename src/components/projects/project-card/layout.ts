const PREVIEW_COUNT = 5;

/** A card showing its first chips, with a toggle when more exist. */
export function collapsedLayout(technologies: string[], tags: string[]) {
  const layout = sharedLayout(
    technologies,
    tags,
    technologies.slice(0, PREVIEW_COUNT),
    tags.slice(0, PREVIEW_COUNT)
  );
  return { ...layout, showExpand: layout.hasMore, showCollapse: false };
}

/** A card showing every chip, with a toggle back to the collapsed view. */
export function expandedLayout(technologies: string[], tags: string[]) {
  const layout = sharedLayout(technologies, tags, technologies, tags);
  return { ...layout, showExpand: false, showCollapse: layout.hasMore };
}

/** Chip counts and toggle placement; the tags row carries the toggle when it has visible tags. */
function sharedLayout(
  technologies: string[],
  tags: string[],
  visibleTechnologies: string[],
  visibleTags: string[]
) {
  const tagsRowHasToggle = visibleTags.length > 0;
  return {
    visibleTechnologies,
    visibleTags,
    hasMore: technologies.length > PREVIEW_COUNT || tags.length > PREVIEW_COUNT,
    hiddenCount:
      Math.max(0, technologies.length - PREVIEW_COUNT) +
      Math.max(0, tags.length - PREVIEW_COUNT),
    tagsRowHasToggle,
    techRowHasToggle: !tagsRowHasToggle && visibleTechnologies.length > 0,
  };
}

export type TechnologyLayout = ReturnType<typeof collapsedLayout>;
