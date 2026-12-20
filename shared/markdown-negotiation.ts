const MAX_HTML_BYTES = 2_097_152;

type ConversionOptions = Parameters<Ai['toMarkdown']>[1];
type Converted = Partial<{ data: string; tokens: number }>;

// shortcut: workers-types lacks conversionOptions.html.resolveLinks, so the
// runtime shape is sent as-is behind a cast; drop the cast once the types catch up.
const conversionOptions = (origin: string): ConversionOptions =>
  ({
    conversionOptions: { html: { resolveLinks: origin } },
  }) as unknown as ConversionOptions;

export function wantsMarkdown(request: Request): boolean {
  return (request.headers.get('Accept') ?? '').includes('text/markdown');
}

export function isHtmlPagePath(pathname: string): boolean {
  if (pathname === '/auth.md') return false;
  if (pathname.startsWith('/.well-known/')) return false;
  if (pathname.endsWith('/')) return true;
  return /\.html?$/i.test(pathname);
}

function isConvertibleHtml(response: Response): boolean {
  const contentType = response.headers.get('content-type') ?? '';
  return response.ok && contentType.includes('text/html');
}

/** Estimated tokens when the converter reports none (about four bytes per token). */
function estimateTokens(markdown: string): number {
  return Math.ceil(new TextEncoder().encode(markdown).length / 4);
}

async function convertToMarkdown(
  html: string,
  origin: string,
  env: { AI: Ai }
): Promise<{ markdown: string; tokens: number }> {
  const result = await env.AI.toMarkdown(
    { name: 'page.html', blob: new Blob([html], { type: 'text/html' }) },
    conversionOptions(origin)
  );
  const doc: Converted | undefined = Array.isArray(result) ? result[0] : result;
  const markdown = doc?.data ?? '';
  const tokens =
    doc?.tokens && doc.tokens > 0 ? doc.tokens : estimateTokens(markdown);
  return { markdown, tokens };
}

function markdownHeaders(tokens: number): Headers {
  const headers = new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    Vary: 'accept',
    'Content-Signal': 'ai-train=yes, search=yes, ai-input=yes',
  });
  headers.set('x-markdown-tokens', String(tokens));
  return headers;
}

export async function negotiateMarkdown(
  request: Request,
  response: Response,
  env: { AI: Ai }
): Promise<Response> {
  if (!isConvertibleHtml(response)) return response;
  const html = await response.text();
  if (html.length > MAX_HTML_BYTES)
    return new Response('HTML response exceeds markdown conversion limit', {
      status: 413,
    });
  const { markdown, tokens } = await convertToMarkdown(
    html,
    new URL(request.url).origin,
    env
  );
  return new Response(markdown, {
    status: response.status,
    headers: markdownHeaders(tokens),
  });
}
