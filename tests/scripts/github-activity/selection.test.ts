import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderGitHubActivityTypeScript } from '../../../scripts/lib/github/render';
import {
  selectGitHubActivityRepositories,
  validateGitHubActivitySnapshot,
} from '../../../scripts/lib/github/activity';
import { SITE_REPOSITORY, sourceRepository } from './fixtures';

const repoAt = (index: number) => ({
  name: `repo-${index}`,
  description: '',
  html_url: `https://github.com/dytsou/repo-${index}`,
  stargazers_count: 0,
  language: null,
});

test('selects six owned public non-fork repositories in source order', () => {
  const repositories = [
    sourceRepository('first'),
    sourceRepository('forked', { fork: true }),
    sourceRepository('private', { private: true }),
    sourceRepository('foreign', { owner: { login: 'someone-else' } }),
    ...['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'].map((name) =>
      sourceRepository(name)
    ),
  ];

  const selected = selectGitHubActivityRepositories(repositories);

  assert.deepEqual(
    selected.map((repository) => repository.name),
    ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']
  );
  assert.deepEqual(Object.keys(selected[0] ?? {}), [
    'name',
    'description',
    'html_url',
    'stargazers_count',
    'language',
  ]);
});

test('rejects empty, oversized, or malformed snapshots', () => {
  assert.throws(
    () => validateGitHubActivitySnapshot([]),
    /must contain at least one repository/
  );
  assert.throws(
    () =>
      validateGitHubActivitySnapshot(
        Array.from({ length: 7 }, (_, index) => repoAt(index))
      ),
    /cannot contain more than 6/
  );
  assert.throws(
    () =>
      validateGitHubActivitySnapshot([
        { ...repoAt(0), html_url: 'https://example.com/bad', name: 'bad' },
      ]),
    /invalid repository data/
  );
});

test('renders the static TypeScript data module', () => {
  const output = renderGitHubActivityTypeScript([SITE_REPOSITORY]);

  assert.match(output, /export type GitHubActivityRepo/);
  assert.match(output, /export const GITHUB_ACTIVITY_REPOS/);
  assert.match(output, /https:\/\/github\.com\/dytsou\/site/);
});
