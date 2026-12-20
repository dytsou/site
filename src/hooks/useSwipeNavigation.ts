import { useEffect } from 'react';
import { useSwipeListeners } from './swipe/listeners';
import { useSwipeRefs, resetRouteState } from './swipe/refs';
import { normalizePath } from './swipe/route';

interface UseSwipeNavigationOptions {
  routeOrder: string[];
  currentPath: string;
  minSwipeDistance?: number;
  minScrollDelta?: number;
  enabled?: boolean;
  navigationCooldown?: number;
}

export function useSwipeNavigation({
  routeOrder,
  currentPath,
  minSwipeDistance = 50,
  minScrollDelta = 50,
  enabled = true,
  navigationCooldown = 500,
}: UseSwipeNavigationOptions) {
  const refs = useSwipeRefs();
  const normalizedRoutes = routeOrder.map(normalizePath);
  const normalizedCurrent = normalizePath(currentPath);

  useEffect(() => {
    resetRouteState(refs);
  }, [normalizedCurrent, refs]);

  useSwipeListeners(refs, {
    enabled,
    normalizedCurrent,
    normalizedRoutes,
    navigationCooldown,
    minSwipeDistance,
    minScrollDelta,
  });
}
