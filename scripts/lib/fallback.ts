/** Tries each URL in order and stops at the first success; when every attempt fails, the last failure is thrown. */
export async function firstSuccessful(
  urls: string[],
  attempt: (url: string) => Promise<void>,
  emptyMessage: string
): Promise<void> {
  const candidates = [...new Set(urls)];
  if (candidates.length === 0) throw new Error(emptyMessage);

  let lastError: unknown;
  for (const url of candidates) {
    try {
      await attempt(url);
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
