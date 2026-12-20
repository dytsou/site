import { useEffect } from 'react';
import { createNavigator } from './navigate';
import { createTouchHandlers, createWheelHandler } from './gesture';
import type { SwipeRefs } from './refs';

export interface SwipeListenerOptions {
  enabled: boolean;
  normalizedCurrent: string;
  normalizedRoutes: string[];
  navigationCooldown: number;
  minSwipeDistance: number;
  minScrollDelta: number;
}

function shouldListen(enabled: boolean, current: string): boolean {
  if (!enabled || current === '/insights/') return false;
  const previewing = new URLSearchParams(globalThis.location.search)
    .getAll('heatmap-preview')
    .includes('1');
  if (previewing) return false;
  return !globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Binds touch and wheel handlers to the body; returns the matching cleanup. */
function bindListeners(
  refs: SwipeRefs,
  options: SwipeListenerOptions
): () => void {
  const navigate = createNavigator(
    options.normalizedRoutes,
    options.normalizedCurrent,
    options.navigationCooldown,
    refs
  );
  const touch = createTouchHandlers(refs, navigate, options.minSwipeDistance);
  const handleWheel = createWheelHandler(
    refs,
    navigate,
    options.minScrollDelta
  );
  const element = document.body;
  const passive = { passive: true };
  element.addEventListener('touchstart', touch.handleTouchStart, passive);
  element.addEventListener('touchmove', touch.handleTouchMove, passive);
  element.addEventListener('touchend', touch.handleTouchEnd, passive);
  element.addEventListener('wheel', handleWheel, passive);

  return () => {
    element.removeEventListener('touchstart', touch.handleTouchStart);
    element.removeEventListener('touchmove', touch.handleTouchMove);
    element.removeEventListener('touchend', touch.handleTouchEnd);
    element.removeEventListener('wheel', handleWheel);
  };
}

/** Attaches the touch and wheel listeners to the body for the current route. */
export function useSwipeListeners(
  refs: SwipeRefs,
  options: SwipeListenerOptions
): void {
  const { enabled, normalizedCurrent, normalizedRoutes, navigationCooldown } =
    options;
  const { minSwipeDistance, minScrollDelta } = options;

  useEffect(() => {
    if (!shouldListen(enabled, normalizedCurrent)) return;
    return bindListeners(refs, {
      enabled,
      normalizedCurrent,
      normalizedRoutes,
      navigationCooldown,
      minSwipeDistance,
      minScrollDelta,
    });
  }, [
    refs,
    enabled,
    minScrollDelta,
    minSwipeDistance,
    navigationCooldown,
    normalizedCurrent,
    normalizedRoutes,
  ]);
}
