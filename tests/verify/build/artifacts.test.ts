import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import * as build from '../../../scripts/verify/build/index';
import { createBuildFixture } from './fixture';

test('private artifact exists and is noindex while public routes remain discoverable', async (t) => {
  assert.equal(typeof build.verifyHeatmapBuild, 'function');
  const f = await createBuildFixture(t);
  await f.verify();
  await f.put(
    'insights/index.html',
    "<meta content='nofollow, noindex' name='robots'>"
  );
  await f.verify();
});

test('missing private HTML or missing noindex fails the build check', async (t) => {
  const f = await createBuildFixture(t);
  await rm(path.join(f.outputDir, 'insights/index.html'));
  await assert.rejects(f.verify(), /Missing private heatmap artifact/);
  await f.put('insights/index.html', '<meta name="robots" content="index">');
  await assert.rejects(f.verify(), /noindex/);
});

test('quoted attributes preserve delimiters and reject misleading robots text', async (t) => {
  const f = await createBuildFixture(t);
  await f.put(
    'insights/index.html',
    `<meta title="name='robots' content='noindex'" name="robots" content="index">`
  );
  await assert.rejects(f.verify(), /noindex/);
  await f.put(
    'insights/index.html',
    `<meta ${'x'.repeat(100_000)} name='ROBOTS' content='NOINDEX, nofollow'>`
  );
  await f.verify();
  await f.put(
    'index.html',
    `<a title="owner's report" HREF='/insights/'>Report</a>`
  );
  await assert.rejects(f.verify(), /public HTML/);
});
