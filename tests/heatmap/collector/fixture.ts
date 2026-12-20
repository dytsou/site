import {
  buildHeatmapEvent,
  installHeatmapCollector,
} from '../../../src/scripts/client/click-heatmap';
import { FakeElement } from './element';

type Click = Parameters<typeof buildHeatmapEvent>[0];
type Doc = Parameters<typeof buildHeatmapEvent>[1];
type Win = Parameters<typeof buildHeatmapEvent>[2];
type Listeners = Map<
  string,
  { listener: (event: Click) => void; options: AddEventListenerOptions }
>;

export { FakeElement };
export const NOW = Date.parse('2026-10-04T12:34:56Z');

export interface FixtureOptions {
  path?: string;
  search?: string;
  width?: number;
  target?: string;
  state?: string;
}

function createDocument(root: FakeElement, listeners: Listeners) {
  return {
    documentElement: root,
    addEventListener: (
      name: string,
      listener: (event: Click) => void,
      options: AddEventListenerOptions
    ) => listeners.set(name, { listener, options }),
    removeEventListener: (name: string) => listeners.delete(name),
  };
}

function createWindow(
  path: string,
  search: string,
  width: number,
  requests: unknown[][]
) {
  return {
    location: { pathname: path, search },
    innerWidth: width,
    fetch: (...args: unknown[]) => {
      requests.push(args);
      return Promise.resolve({});
    },
  };
}

function createClick(icon: FakeElement) {
  return {
    isTrusted: true,
    target: icon,
    detail: 1,
    button: 0,
    clientX: 60,
    clientY: 40,
    pageX: 60.8,
    pageY: 400.2,
  };
}

export function createFixture({
  path = '/',
  search = '',
  width = 390,
  target = 'home.projects',
  state = 'default',
}: FixtureOptions = {}) {
  const root = new FakeElement('HTML', {
    heatmapPage: path,
    heatmapLayout: path === '/projects/' ? 'projects-v1' : 'home-v1',
    heatmapBuild: 'abcdef1234567',
  });
  const control = new FakeElement(
    'A',
    { heatmapTarget: target, heatmapState: state },
    root
  );
  const icon = new FakeElement('svg', {}, control);
  const listeners: Listeners = new Map();
  const requests: unknown[][] = [];
  return {
    root,
    control,
    icon,
    doc: createDocument(root, listeners),
    win: createWindow(path, search, width, requests),
    click: createClick(icon),
    requests,
    listeners,
  };
}

export type Fixture = ReturnType<typeof createFixture>;

/** Builds the event the collector would send for `click` on this fixture's page. */
export function buildFor(f: Fixture, click: object = f.click) {
  return buildHeatmapEvent(
    click as Click,
    f.doc as unknown as Doc,
    f.win as unknown as Win,
    NOW
  );
}

export function installFor(f: Fixture): () => void {
  return installHeatmapCollector(
    f.doc as unknown as Doc,
    f.win as unknown as Win
  );
}
