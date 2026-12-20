import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUILD_ROUTES, createBuildFixture } from './fixture';

test('public route manifest and public HTML navigation cannot advertise private paths', async (t) => {
  const f = await createBuildFixture(t);
  await assert.rejects(
    f.verify({ routes: [...BUILD_ROUTES, { path: '/insights' }] }),
    /public route manifest/
  );
  for (const href of [
    '/insights/',
    'https://dy.tsou.me/insights',
    '/api/insights/report',
  ]) {
    await f.put('index.html', `<nav><a href="${href}">Report</a></nav>`);
    await assert.rejects(f.verify(), /public HTML/);
  }
});

test('sitemap, agent discovery, and public text discovery cannot include private report endpoints', async (t) => {
  const f = await createBuildFixture(t);
  for (const file of [
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    '.well-known/api-catalog',
    'site-routes.json',
    'auth.md',
  ]) {
    await f.put(file, 'https://dy.tsou.me/insights/');
    await assert.rejects(f.verify(), /public discovery/);
    await f.put(file, 'https://dy.tsou.me/projects/');
  }
});
