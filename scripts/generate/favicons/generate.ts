import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';
import {
  DEFAULT_OUTPUT_DIR,
  PRIMARY_OUTPUT,
  PRIMARY_SIZE,
  type FaviconOptions,
} from './options';

const repoRoot = process.cwd();
const resolvePath = (filePath: string): string =>
  path.resolve(repoRoot, filePath);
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
  const outputPath = resolvePath(outputDir);
  const source = await readFile(resolvePath(input));
  const updatesPrimary =
    outputPath === resolvePath(DEFAULT_OUTPUT_DIR) &&
    sizes.includes(PRIMARY_SIZE);

  await mkdir(outputPath, { recursive: true });
  await Promise.all(sizes.map((size) => renderSize(source, outputPath, size)));

  if (updatesPrimary) {
    const primaryOutput = resolvePath(PRIMARY_OUTPUT);
    await copyFile(
      path.join(outputPath, sizeFileName(PRIMARY_SIZE)),
      primaryOutput
    );
    console.log(`Updated ${path.relative(repoRoot, primaryOutput)}`);
  }
}
