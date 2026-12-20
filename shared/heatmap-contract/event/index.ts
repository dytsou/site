import {
  GRID_SIZE,
  HEATMAP_THEMES,
  HEATMAP_VERSION,
  MAX_EVENT_AGE_MS,
  MAX_EVENT_FUTURE_MS,
  MAX_PAGE_COORDINATE,
} from '../constants';
import { getHeatmapPage, getHeatmapTarget } from '../lookup';
import {
  exactFields,
  isBoundedInteger,
  isOneOf,
  isViewportBand,
  record,
} from '../guards';
import { validateTargetState } from './target';
import type { HeatmapEvent, HeatmapTarget, ViewportBand } from '../types';

type Event = Record<string, unknown>;

const BASE_FIELDS = [
  'version',
  'page',
  'target',
  'layout',
  'build',
  'viewport',
  'theme',
  'state',
  'kind',
  'time',
];
const SPATIAL_FIELDS = ['x', 'y', 'pageX', 'pageY'];
const BUILD_PATTERN = /^(?:local|[a-f0-9]{7,40})$/;
const EIGHT_TRILLION_MS = 8_640_000_000_000_000;

const invalidEvent = (): TypeError => new TypeError('Invalid heatmap event');

/** Page, target and layout must all match the registered contract for this version. */
function resolveTarget(event: Event): Readonly<HeatmapTarget> {
  const page = getHeatmapPage(event.page);
  const target = getHeatmapTarget(event.page, event.target);
  if (
    event.version !== HEATMAP_VERSION ||
    !page ||
    !target ||
    event.layout !== page.layout
  )
    throw invalidEvent();
  return target;
}

function assertBuild(event: Event): asserts event is Event & { build: string } {
  if (typeof event.build !== 'string' || !BUILD_PATTERN.test(event.build))
    throw invalidEvent();
}

function assertViewportAndTheme(
  event: Event
): asserts event is Event & { viewport: ViewportBand } {
  if (!isViewportBand(event.viewport) || !isOneOf(HEATMAP_THEMES, event.theme))
    throw invalidEvent();
}

function assertKindAndState(
  event: Event
): asserts event is Event & { state: string } {
  if (
    typeof event.state !== 'string' ||
    (event.kind !== 'pointer' && event.kind !== 'keyboard')
  )
    throw invalidEvent();
}

function assertTimeWindow(event: Event, now: number): void {
  if (
    !isBoundedInteger(now, EIGHT_TRILLION_MS) ||
    !isBoundedInteger(event.time, EIGHT_TRILLION_MS) ||
    event.time < now - MAX_EVENT_AGE_MS ||
    event.time > now + MAX_EVENT_FUTURE_MS
  )
    throw invalidEvent();
}

function assertPointerCoordinates(event: Event): void {
  if (event.kind !== 'pointer') return;
  if (
    !isBoundedInteger(event.x, GRID_SIZE - 1) ||
    !isBoundedInteger(event.y, GRID_SIZE - 1) ||
    !isBoundedInteger(event.pageX, MAX_PAGE_COORDINATE) ||
    !isBoundedInteger(event.pageY, MAX_PAGE_COORDINATE)
  )
    throw new TypeError('Invalid pointer coordinates');
}

function projectFields(event: Event, fields: readonly string[]): HeatmapEvent {
  return Object.fromEntries(
    fields.map((field) => [field, event[field]])
  ) as unknown as HeatmapEvent;
}

/**
 * Accept one exact, anonymous event. Validation returns a new object with a
 * stable field order. Keyboard events must omit every spatial field.
 */
export function validateHeatmapEvent(
  input: unknown,
  { now = Date.now() }: { now?: number } = {}
): HeatmapEvent {
  const event = record(input);
  const fields =
    event.kind === 'pointer'
      ? [...BASE_FIELDS, ...SPATIAL_FIELDS]
      : BASE_FIELDS;
  exactFields(event, fields);
  const target = resolveTarget(event);
  assertBuild(event);
  assertViewportAndTheme(event);
  assertKindAndState(event);
  assertTimeWindow(event, now);
  validateTargetState(target, event.state, event.viewport);
  assertPointerCoordinates(event);
  return projectFields(event, fields);
}
