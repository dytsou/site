#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  buildTarget,
  canonicalTrailingSlashRedirect,
  matchRoute,
  matchesPrefix,
  isEdgeCacheableContent,
  preventHtmlEdgeCache,
} from '../workers/front-door/src/routing.js';

const manifest = JSON.parse(
  await readFile('src/data/route-manifest.json', 'utf8')
);

assert.equal(matchesPrefix('/about/', '/'), true);
assert.equal(matchesPrefix('/cal/', '/cal/'), true);
assert.equal(matchesPrefix('/cal', '/cal/'), true);
assert.equal(matchesPrefix('/calendar/', '/cal/'), false);

// Subpath apps (/resume/, /cal/, /p/feature-toggle-workshop/) are served by
// their own Workers on more specific Workers Routes (dy.tsou.me/resume/* ...),
// so they never reach the front door. Exercise prefix stripping with a fixture
// so the routing logic stays covered while the manifest only holds the site.
const fixture = [
  {
    pathPrefix: '/app/',
    backend: 'https://app.example.pages.dev',
    stripPrefix: '/app',
  },
  {
    pathPrefix: '/',
    backend: 'https://site.example.pages.dev',
    stripPrefix: '',
  },
];

assert.equal(canonicalTrailingSlashRedirect('/app', fixture), '/app/');
assert.equal(canonicalTrailingSlashRedirect('/app/', fixture), null);
assert.equal(canonicalTrailingSlashRedirect('/app/foo', fixture), null);
assert.equal(canonicalTrailingSlashRedirect('/about', fixture), null);

const appRoute = matchRoute('/app/asset/favicon.png', fixture);
assert.equal(appRoute?.pathPrefix, '/app/');
assert.equal(
  buildTarget('https://dy.tsou.me/app/asset/favicon.png', appRoute),
  'https://app.example.pages.dev/asset/favicon.png'
);
assert.equal(
  buildTarget('https://dy.tsou.me/app/', appRoute),
  'https://app.example.pages.dev/'
);

// Assert against whatever backend the real manifest points at, so the test
// survives backend cutovers without edits.
const rootRoute = matchRoute('/about/', manifest);
assert.equal(rootRoute?.pathPrefix, '/');
assert.equal(
  buildTarget('https://dy.tsou.me/about/', rootRoute),
  `${rootRoute.backend}/about/`
);
for (const workerMount of [
  '/resume/',
  '/cal/',
  '/p/feature-toggle-workshop/',
]) {
  assert.equal(
    manifest.some((route) => route.pathPrefix === workerMount),
    false,
    `${workerMount} is served by its own Worker route; keep it out of the manifest`
  );
}

// HTML must be marked non-cacheable at the edge so trailing-slash variants
// (/cal vs /cal/) never serve independent stale entries; hashed assets stay
// edge-cacheable.
assert.equal(isEdgeCacheableContent('text/html; charset=utf-8'), false);
assert.equal(isEdgeCacheableContent('text/css'), true);
assert.equal(isEdgeCacheableContent(''), true);

const htmlResponse = preventHtmlEdgeCache(
  new Response('<!doctype html>', {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
    },
  })
);
assert.equal(
  htmlResponse.headers.get('Cloudflare-CDN-Cache-Control'),
  'no-store'
);
assert.equal(
  htmlResponse.headers.get('cache-control'),
  'public, max-age=0, must-revalidate'
);

const assetResponse = preventHtmlEdgeCache(
  new Response('body{}', { headers: { 'content-type': 'text/css' } })
);
assert.equal(assetResponse.headers.get('Cloudflare-CDN-Cache-Control'), null);

console.log('✓ verify-front-door-routing passed');
