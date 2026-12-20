import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

const repoRoot = path.resolve(import.meta.dirname, '../..');

test('production and preview click datasets are explicitly separate with preview collection disabled', async () => {
  const config = await readFile(path.join(repoRoot, 'wrangler.toml'), 'utf8');
  const [production, preview] = config.split('[env.preview.vars]');
  assert.match(production ?? '', /HEATMAP_DATASET = "site_click_events"/);
  assert.ok(preview, 'preview non-inheritable keys must be explicit');
  assert.match(preview, /HEATMAP_PUBLIC_ORIGINS = '\[\]'/);
  assert.match(preview, /HEATMAP_DATASET = "site_click_events_preview"/);
  assert.match(
    preview,
    /\[\[env.preview.analytics_engine_datasets\]\][\s\S]*binding = "CLICK_EVENTS"[\s\S]*dataset = "site_click_events_preview"/
  );
  assert.match(preview, /\[env.preview.ai\][\s\S]*binding = "AI"/);
  // Activity snapshots live in Workers KV, so the Pages config carries no D1 binding.
  assert.doesNotMatch(config, /d1_databases/);
});
