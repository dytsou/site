import type { Direction } from './route';
import type { SwipeRefs } from './refs';
import { isInteractiveTarget } from './target';

type Navigate = (direction: Direction) => void;

function resetTouch(refs: SwipeRefs): void {
  refs.touchStartX.current = null;
  refs.touchStartY.current = null;
  refs.touchEndX.current = null;
  refs.touchEndY.current = null;
}

export function createTouchHandlers(
  refs: SwipeRefs,
  navigate: Navigate,
  minSwipeDistance: number
) {
  const handleTouchStart = (event: TouchEvent) => {
    if (isInteractiveTarget(event.target as HTMLElement)) return;
    refs.touchStartX.current = event.touches[0].clientX;
    refs.touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchMove = (event: TouchEvent) => {
    refs.touchEndX.current = event.touches[0].clientX;
    refs.touchEndY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const startX = refs.touchStartX.current;
    const startY = refs.touchStartY.current;
    const endX = refs.touchEndX.current;
    const endY = refs.touchEndY.current;
    if (startX === null || startY === null || endX === null || endY === null)
      return;

    const deltaX = endX - startX;
    const deltaY = endY - startY;
    if (
      Math.abs(deltaX) > Math.abs(deltaY) &&
      Math.abs(deltaX) > minSwipeDistance
    ) {
      refs.scrollAccumulator.current = 0;
      navigate(deltaX > 0 ? 'right' : 'left');
    }
    resetTouch(refs);
  };

  return { handleTouchStart, handleTouchMove, handleTouchEnd };
}

export function createWheelHandler(
  refs: SwipeRefs,
  navigate: Navigate,
  minScrollDelta: number
) {
  return (event: WheelEvent) => {
    if (isInteractiveTarget(event.target as HTMLElement)) return;
    const isHorizontal =
      Math.abs(event.deltaX) > Math.abs(event.deltaY) &&
      Math.abs(event.deltaX) > 0;
    if (!isHorizontal) {
      refs.scrollAccumulator.current = 0;
      return;
    }
    refs.scrollAccumulator.current += event.deltaX;
    if (Math.abs(refs.scrollAccumulator.current) >= minScrollDelta) {
      navigate(refs.scrollAccumulator.current > 0 ? 'right' : 'left');
      refs.scrollAccumulator.current = 0;
    }
  };
}
