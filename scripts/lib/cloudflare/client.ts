import Cloudflare, { APIConnectionError, APIError } from 'cloudflare';

export type CloudflareClient = Cloudflare;

export function createCloudflareClient(apiToken: string): CloudflareClient {
  return new Cloudflare({ apiToken });
}

/** Secrets pasted into CI settings often carry stray whitespace; it is never part of the value. */
export function cleanSecret(value: string | undefined): string {
  return (value ?? '').replace(/\s/g, '');
}

/** An API rejection means the token lacks the permission; anything else is a transport failure. */
export function failureReason(
  error: unknown
): 'request-failed' | 'api-rejected' {
  return error instanceof APIError && !(error instanceof APIConnectionError)
    ? 'api-rejected'
    : 'request-failed';
}
