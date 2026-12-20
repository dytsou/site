import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  buildTarget,
  canonicalTrailingSlashRedirect,
  isEdgeCacheableContent,
  matchesPrefix,
  matchRoute,
  preventHtmlEdgeCache,
} from '../../workers/front-door/src/routing';
import { runAsScript } from '../lib/run';

type Route = Parameters<typeof matchRoute>[1][number];

// Subpath apps (/resume/, /cal/, /p/feature-toggle-workshop/) are served by their own Workers,
// so they must stay out of the manifest. The fixture exercises prefix stripping instead.
const FIXTURE: Route[] = [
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
const WORKER_MOUNTS = ['/resume/', '/cal/', '/p/feature-toggle-workshop/'];

function assertPrefixMatching(): void {
  assert.equal(matchesPrefix('/about/', '/'), true);
  assert.equal(matchesPrefix('/cal/', '/cal/'), true);
  assert.equal(matchesPrefix('/cal', '/cal/'), true);
  assert.equal(matchesPrefix('/calendar/', '/cal/'), false);
}

function assertRedirectsAndTargets(): void {
  assert.equal(canonicalTrailingSlashRedirect('/app', FIXTURE), '/app/');
  assert.equal(canonicalTrailingSlashRedirect('/app/', FIXTURE), null);
  assert.equal(canonicalTrailingSlashRedirect('/app/foo', FIXTURE), null);
  assert.equal(canonicalTrailingSlashRedirect('/about', FIXTURE), null);

  const appRoute = matchRoute('/app/asset/favicon.png', FIXTURE);
  assert.equal(appRoute?.pathPrefix, '/app/');
  assert.equal(
    buildTarget('https://dy.tsou.me/app/asset/favicon.png', appRoute),
    'https://app.example.pages.dev/asset/favicon.png'
  );
  assert.equal(
    buildTarget('https://dy.tsou.me/app/', appRoute),
    'https://app.example.pages.dev/'
  );
}

/** Asserts against whatever backend the real manifest points at, so backend cutovers need no edits. */
function assertManifest(manifest: Route[]): void {
  const rootRoute = matchRoute('/about/', manifest);
  assert.equal(rootRoute?.pathPrefix, '/');
  assert.equal(
    buildTarget('https://dy.tsou.me/about/', rootRoute),
    `${rootRoute?.backend}/about/`
  );
  for (const workerMount of WORKER_MOUNTS) {
    assert.equal(
      manifest.some((route) => route.pathPrefix === workerMount),
      false,
      `${workerMount} is served by its own Worker route; keep it out of the manifest`
    );
  }
}

/** HTML must not be edge-cached, so trailing-slash variants never serve stale entries; assets may be. */
function assertCacheHeaders(): void {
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
}

export async function verifyFrontDoorRouting(): Promise<void> {
  const manifest = JSON.parse(
    await readFile('src/data/route-manifest.json', 'utf8')
  ) as Route[];
  assertPrefixMatching();
  assertRedirectsAndTargets();
  assertManifest(manifest);
  assertCacheHeaders();
  console.log('✓ verify-front-door-routing passed');
}

await runAsScript(import.meta.url, verifyFrontDoorRouting);
