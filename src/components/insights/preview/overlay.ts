import type { Clip, Point } from './types';

const BASE_RADIUS = 12;
const RADIUS_SCALE = 13;

function clipPathFor(clip: Clip, point: Point, radius: number): string {
  const top = Math.max(0, clip.top - (point.top - radius));
  const right = Math.max(0, point.left + radius - clip.right);
  const bottom = Math.max(0, point.top + radius - clip.bottom);
  const left = Math.max(0, clip.left - (point.left - radius));
  return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
}

function createDot(doc: Document, point: Point, max: number): HTMLSpanElement {
  const dot = doc.createElement('span');
  dot.dataset.heatmapCount = String(point.count);
  dot.dataset.heatmapPoint = point.target;
  dot.setAttribute('aria-hidden', 'true');
  const strength = Math.sqrt(point.count / max);
  const radius = BASE_RADIUS + strength * RADIUS_SCALE;
  Object.assign(dot.style, {
    position: 'absolute',
    left: `${point.left}px`,
    top: `${point.top}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    transform: 'translate(-50%, -50%)',
    borderRadius: '50%',
    pointerEvents: 'none',
    opacity: String(0.45 + strength * 0.5),
    background:
      'radial-gradient(circle, #ff4619 0%, #ffad21 28%, #ffc83d88 50%, #ffb21a00 72%)',
    mixBlendMode: 'normal',
    transition: 'none',
  });
  if (point.clip) dot.style.clipPath = clipPathFor(point.clip, point, radius);
  return dot;
}

/** Shared by the live iframe adapter and focused DOM tests. */
export function renderHeatmapOverlay(
  doc: Document,
  layer: HTMLElement,
  points: Point[]
): void {
  layer.style.pointerEvents = 'none';
  const max = Math.max(1, ...points.map((point) => point.count));
  layer.replaceChildren(...points.map((point) => createDot(doc, point, max)));
}
