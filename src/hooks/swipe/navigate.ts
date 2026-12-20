import { nextRouteFor, type Direction } from './route';
import type { SwipeRefs } from './refs';

/** Navigates one route per swipe, ignoring swipes during the cooldown. */
export function createNavigator(
  routes: string[],
  current: string,
  cooldown: number,
  refs: Pick<
    SwipeRefs,
    'isNavigating' | 'lastNavigationTime' | 'scrollAccumulator'
  >
) {
  return (direction: Direction) => {
    const now = Date.now();
    if (
      refs.isNavigating.current ||
      now - refs.lastNavigationTime.current < cooldown
    )
      return;

    const nextRoute = nextRouteFor(direction, routes, current);
    if (!nextRoute || nextRoute === current) return;

    refs.isNavigating.current = true;
    refs.lastNavigationTime.current = now;
    globalThis.location.assign(nextRoute);
    refs.scrollAccumulator.current = 0;
    setTimeout(() => {
      refs.isNavigating.current = false;
    }, cooldown);
  };
}
