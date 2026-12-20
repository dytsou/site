export type Direction = 'left' | 'right';

export function normalizePath(path: string): string {
  if (path === '/') return '/';
  return path.endsWith('/') ? path : `${path}/`;
}

/** Route one step in the swipe direction, wrapping at both ends. */
export function nextRouteFor(
  direction: Direction,
  routes: string[],
  current: string
): string | undefined {
  const index = Math.max(routes.indexOf(current), 0);
  let nextIndex: number;
  if (direction === 'left') nextIndex = (index + 1) % routes.length;
  else if (index === 0) nextIndex = routes.length - 1;
  else nextIndex = index - 1;
  return routes[nextIndex];
}
