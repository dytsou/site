import { XMLParser } from 'fast-xml-parser';

type Attributes = Record<string, string | undefined>;
type SvgEvent =
  { kind: 'circle'; fill: string } | { kind: 'name'; name: string };

const parser = new XMLParser({ ignoreAttributes: false, preserveOrder: true });
const HEX_COLOR = /^#[0-9a-f]+$/i;
const NAME_TEST_ID = 'lang-name';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function textOf(children: unknown): string {
  if (!Array.isArray(children)) return '';
  return children
    .map((child) =>
      isRecord(child) && typeof child['#text'] === 'string'
        ? child['#text']
        : ''
    )
    .join('');
}

function eventsOf(
  tag: string,
  attrs: Attributes,
  children: unknown
): SvgEvent[] {
  const events: SvgEvent[] = [];
  const fill = attrs['@_fill'];
  if (tag === 'circle' && fill && HEX_COLOR.test(fill))
    events.push({ kind: 'circle', fill });
  if (attrs['@_data-testid'] === NAME_TEST_ID) {
    const name = textOf(children).trim();
    if (name) events.push({ kind: 'name', name });
  }
  return events;
}

/** Document-order events: every filled circle is paired with the next language name after it. */
function collect(nodes: unknown[], events: SvgEvent[]): void {
  for (const node of nodes) {
    if (!isRecord(node)) continue;
    const attrs = (node[':@'] ?? {}) as Attributes;
    for (const [tag, children] of Object.entries(node)) {
      if (tag === ':@' || tag === '#text') continue;
      events.push(...eventsOf(tag, attrs, children));
      if (Array.isArray(children)) collect(children, events);
    }
  }
}

/** The compact card lists languages in rank order; each name takes the last circle colour before it. */
export function parseTopLanguages(svg: string): {
  names: string[];
  colors: Map<string, string>;
} {
  const events: SvgEvent[] = [];
  collect(parser.parse(svg) as unknown[], events);

  const names: string[] = [];
  const colors = new Map<string, string>();
  let pendingFills: string[] = [];
  for (const event of events) {
    if (event.kind === 'circle') {
      pendingFills.push(event.fill);
      continue;
    }
    names.push(event.name);
    const fill = pendingFills.at(-1);
    if (fill) colors.set(event.name, fill);
    pendingFills = [];
  }
  return { names, colors };
}
