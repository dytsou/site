import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBuildFixture } from './fixture';

test('static HTML and bundles cannot contain secret names or configured token values', async (t) => {
  const f = await createBuildFixture(t);
  for (const secret of [
    'HEATMAP_READ_TOKEN',
    'HEATMAP_WEB_ANALYTICS_TOKEN',
    'private-fixture-token',
  ]) {
    await f.put('_astro/report.js', `const token = '${secret}';`);
    await assert.rejects(
      f.verify({ env: { HEATMAP_READ_TOKEN: 'private-fixture-token' } }),
      /Secret/
    );
  }
  await f.put('_astro/report.js', 'const previewPath = "/insights/";');
  await f.verify();
});
