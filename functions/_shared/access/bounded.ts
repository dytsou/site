interface BoundedJsonOptions {
  maxBytes: number;
  signal: AbortSignal;
}

// Bound streams even when upstream omits Content-Length. The abort signal
// covers receiving headers AND consuming the body, including a stalled stream.
export async function readBoundedJson(
  response: Response,
  { maxBytes, signal }: BoundedJsonOptions
): Promise<unknown> {
  if (
    !response.ok ||
    !response.body ||
    Number(response.headers.get('Content-Length')) > maxBytes
  )
    throw new Error('Upstream unavailable');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  let rejectAbort!: (reason: Error) => void;
  const aborted = new Promise<never>((_, reject) => {
    rejectAbort = reject;
  });
  const onAbort = () => {
    rejectAbort(new Error('Upstream timeout'));
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener('abort', onAbort, { once: true });
  try {
    if (signal.aborted) throw new Error('Upstream timeout');
    while (true) {
      const result = await Promise.race([reader.read(), aborted]);
      if (result.done) break;
      size += result.value.byteLength;
      if (size > maxBytes) throw new Error('Upstream too large');
      text += decoder.decode(result.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    signal.removeEventListener('abort', onAbort);
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
