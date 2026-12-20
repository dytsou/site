import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import {
  getHeatmapPage,
  getHeatmapTarget,
  HEATMAP_PAGES,
  HEATMAP_TARGETS,
} from '../../../shared/heatmap-contract';

test('registry covers exactly the public routes and has authored unique targets', async () => {
  const routes = JSON.parse(
    await readFile(
      path.join(import.meta.dirname, '../../../src/data/site-routes.json'),
      'utf8'
    )
  ) as { path: string }[];
  assert.deepEqual(
    HEATMAP_PAGES.map((page) => page.path),
    routes.map(({ path: routePath }) =>
      routePath === '/' ? routePath : `${routePath}/`
    )
  );
  assert.equal(getHeatmapPage('/insights/'), null);
  assert.equal(getHeatmapPage('/about'), null);
  assert.equal(
    new Set(HEATMAP_TARGETS.map(({ id }) => id)).size,
    HEATMAP_TARGETS.length
  );
});

test('every page has its layout, navigation, footer and at least one page-specific target', () => {
  for (const page of HEATMAP_PAGES) {
    assert.match(page.layout, /^[a-z]+-v\d+$/);
    assert.ok(getHeatmapTarget(page.path, 'nav.home'));
    assert.ok(getHeatmapTarget(page.path, 'footer.github'));
    assert.ok(
      HEATMAP_TARGETS.some(
        (target) => target.pages.length === 1 && target.pages[0] === page.path
      )
    );
  }
  assert.equal(getHeatmapTarget('/contact/', 'home.projects'), null);
  assert.equal(
    getHeatmapTarget('/projects/', 'project.arbitrary.github'),
    null
  );
  assert.ok(Object.isFrozen(HEATMAP_PAGES[0]));
  assert.ok(Object.isFrozen(HEATMAP_TARGETS[0]?.pages));
});
