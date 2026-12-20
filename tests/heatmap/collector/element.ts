type Authored = (node: FakeElement) => boolean;

const AUTHORED_SELECTORS: Record<string, Authored> = {
  '[data-heatmap-target]': (node) => Boolean(node.dataset.heatmapTarget),
  '[data-heatmap-state]': (node) => Boolean(node.dataset.heatmapState),
  '[data-heatmap-cards]': (node) => Boolean(node.dataset.heatmapCards),
  '[inert], [hidden], [aria-hidden="true"]': (node) =>
    Boolean(
      node.attributes.inert ||
      node.attributes.hidden ||
      node.attributes['aria-hidden'] === 'true'
    ),
};

/** A minimal DOM element: enough for the collector's reads, with only the authored selectors it uses. */
export class FakeElement {
  rect = { left: 10, top: 20, width: 100, height: 40 };
  attributes: Record<string, string | boolean | undefined> = {};
  classList = { contains: (value: string) => value === 'light' };
  disabled?: boolean;
  href?: string;
  textContent?: string;

  constructor(
    public tagName: string,
    public dataset: Record<string, string | undefined> = {},
    public parentElement: FakeElement | null = null
  ) {}

  *ancestors(): Generator<FakeElement> {
    yield this;
    if (this.parentElement) yield* this.parentElement.ancestors();
  }

  closest(selector: string): FakeElement | null {
    const matches = AUTHORED_SELECTORS[selector];
    for (const node of this.ancestors()) {
      if (matches?.(node)) return node;
    }
    return null;
  }

  matches(selector: string): boolean {
    return (
      selector === 'a[href], button' && ['A', 'BUTTON'].includes(this.tagName)
    );
  }

  getAttribute(name: string): string | null {
    const value = this.attributes[name];
    return value === undefined ? null : String(value);
  }

  getBoundingClientRect() {
    return this.rect;
  }
}
