import { isPrivateHeatmapPath } from '../../../shared/heatmap-private';

type Attribute = [name: string, value: string | undefined];

export function quotedAttributes(html: string): Attribute[] {
  return [
    ...html.matchAll(/(?:^|\s)([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g),
  ].map((match): Attribute => [
    (match[1] ?? '').toLowerCase(),
    match[2] ?? match[3],
  ]);
}

function isNoindexMeta(meta: string): boolean {
  const attrs = Object.fromEntries(quotedAttributes(meta));
  return (
    attrs.name?.toLowerCase() === 'robots' &&
    (attrs.content
      ?.toLowerCase()
      .split(/[\s,]+/)
      .includes('noindex') ??
      false)
  );
}

export function assertPrivateNoindex(html: string): void {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  if (!metas.some(isNoindexMeta))
    throw new Error('Private heatmap artifact must be noindex');
}

function parseLink(value: string): URL | null {
  try {
    return new URL(value, 'https://dy.tsou.me');
  } catch {
    return null;
  }
}

export function assertPublicHtmlLinks(content: string, file: string): void {
  for (const [name, value] of quotedAttributes(content)) {
    if (name !== 'href' || value === undefined) continue;
    const link = parseLink(value);
    if (link && isPrivateHeatmapPath(link.pathname)) {
      throw new Error(`Private path advertised in public HTML: ${file}`);
    }
  }
}
