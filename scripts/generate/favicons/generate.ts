import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import process from 'node:process';
import sharp from 'sharp';
import {
  DEFAULT_OUTPUT_DIR,
  PRIMARY_OUTPUT,
  PRIMARY_SIZE,
  type FaviconOptions,
} from './options';

const repoRoot = process.cwd();
const ALLOWED_ROOTS = [repoRoot, tmpdir()];

/** CLI paths may point inside the repository or the OS temp directory, and nowhere else. */
function resolveAllowed(filePath: string): string {
  const resolved = path.resolve(repoRoot, filePath);
  const allowed = ALLOWED_ROOTS.some(
    (root) => resolved === root || resolved.startsWith(root + path.sep)
  );
  if (!allowed)
    throw new Error(
      `Path must stay inside the repository or the temp directory: ${filePath}`
    );
  return resolved;
}
const sizeFileName = (size: number): string => `favicon-${size}x${size}.png`;

async function renderSize(
  source: Buffer,
  outputPath: string,
  size: number
): Promise<void> {
  const destination = path.join(outputPath, sizeFileName(size));
  await sharp(source)
    .resize(size, size, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(destination);
  console.log(`Generated ${path.relative(repoRoot, destination)}`);
}

/** The default output directory also refreshes the 512px primary icon used by the site head. */
export async function generateFavicons({
  input,
  outputDir,
  sizes,
}: Omit<FaviconOptions, 'help'>): Promise<void> {
  const outputPath = resolveAllowed(outputDir);
  const source = await readFile(resolveAllowed(input));
  const updatesPrimary =
    outputPath === resolveAllowed(DEFAULT_OUTPUT_DIR) &&
    sizes.includes(PRIMARY_SIZE);

  await mkdir(outputPath, { recursive: true });
  await Promise.all(sizes.map((size) => renderSize(source, outputPath, size)));

  if (updatesPrimary) {
    const primaryOutput = resolveAllowed(PRIMARY_OUTPUT);
    await copyFile(
      path.join(outputPath, sizeFileName(PRIMARY_SIZE)),
      primaryOutput
    );
    console.log(`Updated ${path.relative(repoRoot, primaryOutput)}`);
  }
}
