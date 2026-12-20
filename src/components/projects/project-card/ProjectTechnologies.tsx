import { Badge } from '../../ui/badge';
import {
  collapsedLayout,
  expandedLayout,
  type TechnologyLayout,
} from './layout';
import { ChipRow, ToggleButtons } from './toggles';

interface ProjectTechnologiesProps {
  heatmapTarget?: string;
  technologies?: string[];
  tags?: string[];
  isExpanded: boolean;
  onToggle: () => void;
}

const renderTech = (tech: string) => <Badge key={tech}>{tech}</Badge>;
const renderTag = (tag: string) => (
  <Badge key={tag} className="tech-tag-hashtag">{`#${tag}`}</Badge>
);

/** Toggle buttons for one row; the row shows them only when it owns the toggle. */
function RowToggles({
  owns,
  showExpand,
  showCollapse,
  heatmapTarget,
  hiddenCount,
  isExpanded,
  onToggle,
}: Readonly<{
  owns: boolean;
  showExpand: boolean;
  showCollapse: boolean;
  heatmapTarget?: string;
  hiddenCount: number;
  isExpanded: boolean;
  onToggle: () => void;
}>) {
  return (
    <ToggleButtons
      heatmapTarget={heatmapTarget}
      hiddenCount={hiddenCount}
      isExpanded={isExpanded}
      onToggle={onToggle}
      showExpand={owns && showExpand}
      showCollapse={owns && showCollapse}
    />
  );
}

function TechnologyRows({
  layout,
  toggle,
}: Readonly<{
  layout: TechnologyLayout;
  toggle: { heatmapTarget?: string; isExpanded: boolean; onToggle: () => void };
}>) {
  const shared = { ...toggle, hiddenCount: layout.hiddenCount };
  return (
    <>
      <ChipRow
        className="project-technologies-row"
        items={layout.visibleTechnologies}
        renderChip={renderTech}
        buttons={
          <RowToggles
            owns={layout.techRowHasToggle}
            showExpand={layout.showExpand}
            showCollapse={layout.showCollapse}
            {...shared}
          />
        }
      />
      <ChipRow
        className="project-tags-row"
        items={layout.visibleTags}
        renderChip={renderTag}
        buttons={
          <RowToggles
            owns={layout.tagsRowHasToggle}
            showExpand={layout.showExpand}
            showCollapse={layout.showCollapse}
            {...shared}
          />
        }
      />
    </>
  );
}

export function ProjectTechnologies({
  heatmapTarget,
  technologies = [],
  tags = [],
  isExpanded,
  onToggle,
}: Readonly<ProjectTechnologiesProps>) {
  const layout: TechnologyLayout = isExpanded
    ? expandedLayout(technologies, tags)
    : collapsedLayout(technologies, tags);
  return (
    <div className="project-technologies">
      <TechnologyRows
        layout={layout}
        toggle={{ heatmapTarget, isExpanded, onToggle }}
      />
    </div>
  );
}
