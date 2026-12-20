import type { ReactNode } from 'react';

interface ToggleButtonsProps {
  heatmapTarget?: string;
  hiddenCount: number;
  isExpanded: boolean;
  onToggle: () => void;
  showExpand: boolean;
  showCollapse: boolean;
}

interface ChipRowProps {
  className: string;
  items: string[];
  renderChip: (item: string) => ReactNode;
  buttons: ReactNode;
}

export function ToggleButtons({
  heatmapTarget,
  hiddenCount,
  isExpanded,
  onToggle,
  showExpand,
  showCollapse,
}: Readonly<ToggleButtonsProps>) {
  return (
    <>
      {showExpand && (
        <button
          type="button"
          data-heatmap-target={heatmapTarget}
          data-heatmap-preview-action="toggle"
          onClick={onToggle}
          className="project-tech-more-button"
          aria-label={`Show ${hiddenCount} more technologies and tags`}
          aria-expanded={isExpanded}
        >
          +{hiddenCount}
        </button>
      )}
      {showCollapse && (
        <button
          type="button"
          data-heatmap-target={heatmapTarget}
          data-heatmap-preview-action="toggle"
          onClick={onToggle}
          className="project-tech-less-button"
          aria-label="Collapse technologies and tags"
          aria-expanded={isExpanded}
        >
          Show less
        </button>
      )}
    </>
  );
}

export function ChipRow({
  className,
  items,
  renderChip,
  buttons,
}: Readonly<ChipRowProps>) {
  if (items.length === 0) return null;
  return (
    <div className={className}>
      {items.map(renderChip)}
      {buttons}
    </div>
  );
}
