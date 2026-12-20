import { useMemo, useRef } from 'react';

export interface SwipeRefs {
  touchStartX: { current: number | null };
  touchStartY: { current: number | null };
  touchEndX: { current: number | null };
  touchEndY: { current: number | null };
  scrollAccumulator: { current: number };
  lastNavigationTime: { current: number };
  isNavigating: { current: boolean };
}

/** Gesture and navigation state kept across effect re-runs; the object identity is stable. */
export function useSwipeRefs(): SwipeRefs {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const touchEndY = useRef<number | null>(null);
  const scrollAccumulator = useRef(0);
  const lastNavigationTime = useRef(0);
  const isNavigating = useRef(false);
  return useMemo(
    () => ({
      touchStartX,
      touchStartY,
      touchEndX,
      touchEndY,
      scrollAccumulator,
      lastNavigationTime,
      isNavigating,
    }),
    [
      touchStartX,
      touchStartY,
      touchEndX,
      touchEndY,
      scrollAccumulator,
      lastNavigationTime,
      isNavigating,
    ]
  );
}

/** Clears per-route state; the mutation lives here, outside hook-returned values. */
export function resetRouteState(refs: {
  scrollAccumulator: { current: number };
  isNavigating: { current: boolean };
}): void {
  refs.scrollAccumulator.current = 0;
  refs.isNavigating.current = false;
}
