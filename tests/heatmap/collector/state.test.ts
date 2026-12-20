import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  FOOTER_QUICK_LINKS,
  FOOTER_SOCIAL_LINKS,
} from '../../../src/data/footer-links';
import { experiences } from '../../../src/data/experience';
import { PROJECTS_CONTENTS } from '../../../src/components/contents/Projects.generated';
import {
  getHeatmapTarget,
  HEATMAP_PROJECTS,
} from '../../../shared/heatmap-contract';
import { buildFor, createFixture } from './fixture';

test('carousel and project state follows the actual rendered grouping and nearest state', () => {
  for (const [width, cards, slide] of [
    [639, 1, 4],
    [640, 2, 2],
    [1024, 3, 1],
    [1440, 4, 1],
  ] as const) {
    const f = createFixture({
      path: '/projects/',
      width,
      target: 'project.vaehor.github',
      state: `slide-${slide}.description-open.tags-closed`,
    });
    f.root.dataset.heatmapCards = String(cards);
    assert.ok(buildFor(f));
    f.root.dataset.heatmapCards = '99';
    assert.equal(buildFor(f), null);
  }
});

test('carousel controls report the slide they point to and reject states outside the grouping', () => {
  const f = createFixture({
    path: '/projects/',
    width: 1440,
    target: 'carousel.next',
    state: 'slide-1',
  });
  f.control.tagName = 'BUTTON';
  f.root.dataset.heatmapCards = '4';
  assert.equal(buildFor(f)?.state, 'slide-1');
  f.control.dataset.heatmapState = 'slide-4';
  assert.equal(buildFor(f), null);
});

test('authored project source IDs and expanding footer/experience controls match the registry', () => {
  assert.deepEqual(
    HEATMAP_PROJECTS.map(({ sourceId }) => sourceId),
    PROJECTS_CONTENTS.filter(({ featured }) => featured).map(({ id }) => id)
  );
  for (const project of HEATMAP_PROJECTS) {
    for (const action of ['github', 'description', 'tags']) {
      assert.ok(
        getHeatmapTarget('/projects/', `project.${project.key}.${action}`)
      );
    }
  }
  for (const link of [...FOOTER_QUICK_LINKS, ...FOOTER_SOCIAL_LINKS]) {
    const target = getHeatmapTarget('/', `footer.${link.heatmapKey}`);
    assert.ok(target);
    assert.ok(target.states.includes('expanded'));
  }
  for (const entry of experiences) {
    assert.ok(
      getHeatmapTarget(
        '/experiences/',
        `experience.${entry.heatmapKey}.details`
      )
    );
    if (entry.orgUrl) {
      assert.ok(
        getHeatmapTarget(
          '/experiences/',
          `experience.${entry.heatmapKey}.organization`
        )
      );
    }
    for (const post of entry.posts ?? []) {
      assert.ok(
        getHeatmapTarget('/experiences/', `experience.${post.heatmapKey}`)
      );
    }
  }
});

test('nearest authored ancestor state wins without reading arbitrary text or URL', () => {
  const f = createFixture({ target: 'footer.github' });
  delete f.control.dataset.heatmapState;
  f.root.dataset.heatmapState = 'expanded';
  f.control.textContent = 'private content';
  f.control.href = 'https://example.com/?secret=visitor';

  const event = buildFor(f);
  assert.equal(event?.state, 'expanded');
  assert.ok(!JSON.stringify(event).includes('private'));
  assert.ok(!JSON.stringify(event).includes('secret'));

  f.control.dataset.heatmapState = 'default';
  assert.equal(buildFor(f)?.state, 'default');
});
