export const NOW = Date.parse('2026-10-04T12:34:56.000Z');

export const POINTER_EVENT = {
  version: 1,
  page: '/',
  target: 'home.projects',
  layout: 'home-v1',
  build: 'abcdef1234567',
  viewport: 'narrow',
  theme: 'light',
  state: 'default',
  kind: 'pointer',
  time: NOW,
  x: 0,
  y: 15,
  pageX: 40,
  pageY: 200,
};

export function keyboardEvent() {
  const { x, y, pageX, pageY, ...event } = POINTER_EVENT;
  return { ...event, kind: 'keyboard' };
}
