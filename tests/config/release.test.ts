import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const HEATMAP_SUITES = [
  'contract',
  'collector',
  'ingestion',
  'access',
  'report',
  'preview',
];

async function readRepoFile(relativePath: string): Promise<string> {
  return readFile(path.join(repoRoot, relativePath), 'utf8');
}

test('aggregate script includes every heatmap suite and Functions compile is wired into release checks', async () => {
  const pkg = JSON.parse(await readRepoFile('package.json')) as {
    scripts: Record<string, string>;
  };
  const aggregate = pkg.scripts['test:heatmap'] ?? '';
  for (const suite of HEATMAP_SUITES) {
    assert.ok(
      aggregate.includes(`tests/heatmap/${suite}/`),
      `missing ${suite} suite`
    );
  }
  assert.ok(aggregate.includes('tests/verify/build/'));
  assert.ok(aggregate.includes('tests/workers/ingestion.test.ts'));
  assert.match(
    pkg.scripts['verify:functions'] ?? '',
    /wrangler pages functions build/
  );

  for (const workflow of ['ci.yml', 'deploy.yml']) {
    const source = await readRepoFile(`.github/workflows/${workflow}`);
    assert.match(source, /run: pnpm test:heatmap/);
    assert.match(source, /run: pnpm verify:functions/);
  }
});

test('Pages deploy installs source dependencies before packaging JOSE-dependent Functions', async () => {
  const source = await readRepoFile('.github/workflows/deploy.yml');
  const deploy = source.slice(source.indexOf('\n  deploy:'));
  const install = deploy.indexOf('run: pnpm install --frozen-lockfile');
  assert.ok(install >= 0);
  assert.ok(
    install < deploy.indexOf('uses: dytsou/cloudflare-subpath-deploy@')
  );
  // setup-node reads the version from package.json engines.node.
  assert.ok(deploy.includes('node-version-file: package.json'));
  assert.ok(deploy.includes('uses: pnpm/action-setup@'));
});
