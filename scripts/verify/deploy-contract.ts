import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';
import { runAsVerifier } from '../lib/run';
import {
  assert,
  isHttpsUrl,
  isOwnerRepo,
  isSlashPath,
  toSafeRepoPath,
} from '../lib/verify';

const repoRoot = process.cwd();

function validateContract(contract: unknown): void {
  assert(
    contract && typeof contract === 'object',
    'contract must be an object'
  );
  const record = contract as Record<string, unknown>;

  assert(isOwnerRepo(record.ownerRepo), 'ownerRepo must be owner/repo');
  assert(isSlashPath(record.canonicalPath), 'canonicalPath must start with /');
  assert(isHttpsUrl(record.canonicalUrl), 'canonicalUrl must be https URL');
  assert(
    typeof record.pagesProject === 'string' && record.pagesProject.length > 0,
    'pagesProject required'
  );
  assert(
    typeof record.outputDir === 'string' && record.outputDir.length > 0,
    'outputDir required'
  );
  assert(isSlashPath(record.basePath), 'basePath must start with /');
  if (record.previewUrl !== undefined) {
    assert(isHttpsUrl(record.previewUrl), 'previewUrl must be https URL');
  }
}

async function assertOutputDirExists(contractOutputDir: string): Promise<void> {
  const safeOutputDir = toSafeRepoPath(repoRoot, contractOutputDir);
  try {
    await access(safeOutputDir);
  } catch {
    throw new Error('output-dir does not exist');
  }
  await access(path.join(safeOutputDir, 'index.html'));
}

export async function verifyDeployContract(): Promise<void> {
  const { positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    strict: false,
  });
  const contractRel = positionals[0] ?? 'deploy-contract.json';
  const outputDirArg = positionals[1] ?? process.env.OUTPUT_DIR;

  await readFile(
    toSafeRepoPath(repoRoot, 'schema/deploy-contract.schema.json'),
    'utf8'
  );
  const contract: unknown = JSON.parse(
    await readFile(toSafeRepoPath(repoRoot, contractRel), 'utf8')
  );
  validateContract(contract);
  const { outputDir } = contract as { outputDir: string };

  if (outputDirArg) {
    assert(
      outputDirArg === outputDir,
      'output-dir must match contract outputDir'
    );
    await assertOutputDirExists(outputDir);
  }
  console.log('✓ verify-deploy-contract passed');
}

await runAsVerifier(
  import.meta.url,
  'verify-deploy-contract',
  verifyDeployContract
);
