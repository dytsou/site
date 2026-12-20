export interface Layer {
  style: Record<string, string>;
  dataset: Record<string, string>;
  children: unknown[];
  removed?: boolean;
  setAttribute(): void;
  contains(): boolean;
  replaceChildren(...children: unknown[]): void;
  remove(): void;
}

export interface HarnessState {
  mutation: ((records: unknown[]) => void) | undefined;
  disconnected: number;
  layer: Layer | undefined;
  frameId: number;
}

export function createNode(): Layer {
  return {
    style: {},
    dataset: {},
    children: [],
    setAttribute() {},
    contains: () => false,
    replaceChildren(...children) {
      this.children = children;
    },
    remove() {
      this.removed = true;
    },
  };
}

/** Observers record their callback and count disconnects so the test can see the adapter's cleanup. */
export function createObservers(state: HarnessState) {
  return {
    MutationObserver: class {
      constructor(fn: (records: unknown[]) => void) {
        state.mutation = fn;
      }
      observe() {
        // The harness calls the callback itself, so there is nothing to observe.
      }
      disconnect() {
        state.disconnected++;
      }
    },
    ResizeObserver: class {
      observe() {
        // The harness calls the callback itself, so there is nothing to observe.
      }
      disconnect() {
        state.disconnected++;
      }
    },
  };
}
