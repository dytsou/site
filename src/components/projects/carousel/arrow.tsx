import type { KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type KeyHandler = (event: KeyboardEvent<HTMLButtonElement>) => void;

const ARROWS = {
  prev: {
    Icon: ChevronLeft,
    label: 'Previous slide',
    target: 'carousel.previous',
    className: 'carousel-control-prev',
  },
  next: {
    Icon: ChevronRight,
    label: 'Next slide',
    target: 'carousel.next',
    className: 'carousel-control-next',
  },
} as const;

export function ArrowButton({
  direction,
  onClick,
  onKeyDown,
  controls,
}: Readonly<{
  direction: keyof typeof ARROWS;
  onClick: () => void;
  onKeyDown?: KeyHandler;
  controls: string;
}>) {
  const { Icon, label, target, className } = ARROWS[direction];
  return (
    <button
      type="button"
      onClick={onClick}
      data-heatmap-target={target}
      data-heatmap-preview-action="slide"
      onKeyDown={onKeyDown}
      className={`carousel-control-button ${className}`}
      aria-label={label}
      aria-controls={controls}
    >
      <Icon className="carousel-control-icon" />
    </button>
  );
}
