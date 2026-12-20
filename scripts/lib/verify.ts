import path from 'node:path';

const FORBIDDEN_SEGMENTS = new Set(['..', '.']);

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('https://');
}

export function isOwnerRepo(value: unknown): value is string {
  return typeof value === 'string' && /^[^/]+\/[^/]+$/.test(value);
}

export function isSlashPath(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('/');
}

function splitSegments(relativePath: string): string[] {
  return relativePath.split(/[/\\]/).filter((segment) => segment.length > 0);
}

function assertSegmentsAllowed(segments: string[]): void {
  for (const segment of segments) {
    assert(!FORBIDDEN_SEGMENTS.has(segment), 'invalid path segment');
  }
}

function withinRoot(candidate: string, rootResolved: string): boolean {
  const rootPrefix = rootResolved.endsWith(path.sep)
    ? rootResolved
    : `${rootResolved}${path.sep}`;
  return candidate === rootResolved || candidate.startsWith(rootPrefix);
}

/** Resolves a repo-relative path after segment validation (no path.resolve on raw input). */
export function toSafeRepoPath(repoRoot: string, relativePath: string): string {
  assert(
    typeof relativePath === 'string' && relativePath.length > 0,
    'path required'
  );
  assert(!path.isAbsolute(relativePath), 'path must be relative');
  const segments = splitSegments(relativePath);
  assertSegmentsAllowed(segments);

  const rootResolved = path.resolve(repoRoot);
  const candidate =
    segments.length === 0
      ? rootResolved
      : path.resolve(path.join(rootResolved, ...segments));
  assert(
    withinRoot(candidate, rootResolved),
    'path must stay inside workspace'
  );
  return candidate;
}
