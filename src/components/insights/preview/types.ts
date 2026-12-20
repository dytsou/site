export type Reason =
  'layout' | 'viewport' | 'theme' | 'state' | 'target' | 'hidden';

export interface Cell {
  target: string;
  layout: string;
  build: string;
  viewport: string;
  theme: string;
  state: string;
  x: number;
  y: number;
  count: number;
}

export interface Clip {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TargetInfo {
  target: string;
  rect: Rect;
  clip: Clip;
  visible: boolean;
  state: string;
  cardsMatch: boolean;
}

export interface Context {
  page: string;
  layout: string;
  viewport: string;
  theme: string;
  targets: TargetInfo[];
}

export interface Point {
  left: number;
  top: number;
  count: number;
  target: string;
  clip: Clip | undefined;
}

export type Omitted = Record<Reason, number>;

export interface MatchResult {
  points: Point[];
  plotted: number;
  omitted: Omitted;
}

/** The iframe's window: the globals (observers, rAF) come from its own realm. */
export type FrameWindow = Window & typeof globalThis;
