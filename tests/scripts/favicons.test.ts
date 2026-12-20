import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { generateFavicons } from '../../scripts/generate/favicons/generate';
import { parseSizes } from '../../scripts/generate/favicons/options';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(import.meta.dirname, '../..');
const scriptPath = path.join(repoRoot, 'scripts/generate/favicons/index.ts');
const trackedOutputDir = path.join(repoRoot, 'public/assets/favicons');
const primaryOutputPath = path.join(repoRoot, 'public/assets/favicon.png');

async function listPngs(directory: string): Promise<string[]> {
  return (await readdir(directory))
    .filter((file) => file.endsWith('.png'))
    .sort();
}

function runGenerator(...args: string[]) {
  return execFileAsync(
    process.execPath,
    ['--import', 'tsx', scriptPath, ...args],
    {
      cwd: repoRoot,
    }
  );
}

async function withTempOutput<T>(
  callback: (outputDir: string) => Promise<T>
): Promise<T> {
  const outputDir = await mkdtemp(
    path.join(os.tmpdir(), 'favicon-generation-')
  );
  try {
    return await callback(outputDir);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
}

async function assertPngDimensions(
  directory: string,
  files: string[]
): Promise<void> {
  await Promise.all(
    files.map(async (file) => {
      const metadata = await sharp(path.join(directory, file)).metadata();
      const size = Number(file.match(/(\d+)x\1\.png$/)?.[1]);
      assert.equal(metadata.format, 'png');
      assert.equal(metadata.width, size);
      assert.equal(metadata.height, size);
    })
  );
}

test('default generation matches the tracked favicon set and dimensions', async () => {
  await withTempOutput(async (outputDir) => {
    await generateFavicons({ outputDir });
    const [generatedFiles, trackedFiles] = await Promise.all([
      listPngs(outputDir),
      listPngs(trackedOutputDir),
    ]);
    assert.deepEqual(generatedFiles, trackedFiles);
    await assertPngDimensions(outputDir, generatedFiles);
  });
});

test('default generation refreshes the primary favicon at its source size', async () => {
  await runGenerator();
  const [primary, generated] = await Promise.all([
    readFile(primaryOutputPath),
    readFile(path.join(trackedOutputDir, 'favicon-512x512.png')),
  ]);
  assert.deepEqual(primary, generated);
});

test('custom sizes are deduplicated', async () => {
  await withTempOutput(async (outputDir) => {
    assert.deepEqual(parseSizes('24,24,96'), [24, 96]);
    await generateFavicons({ outputDir, sizes: parseSizes('24,24,96') });
    assert.deepEqual(await listPngs(outputDir), [
      'favicon-24x24.png',
      'favicon-96x96.png',
    ]);
  });
});

test('--help succeeds, invalid sizes fail clearly, and output paths are not accepted', async () => {
  const help = await runGenerator('--help');
  assert.match(help.stdout, /Usage: pnpm generate:favicons/);

  await assert.rejects(
    () => runGenerator('--sizes', '0'),
    (error: { code?: number; stderr?: string }) => {
      assert.equal(error.code, 1);
      assert.match(error.stderr ?? '', /Invalid icon size: 0/);
      return true;
    }
  );

  await assert.rejects(
    () => runGenerator('--output-dir', os.tmpdir()),
    (error: { code?: number; stderr?: string }) => {
      assert.equal(error.code, 1);
      assert.match(error.stderr ?? '', /Unknown option/);
      return true;
    }
  );
});
