import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';
import {
  DEFAULT_INPUT,
  DEFAULT_OUTPUT_DIR,
  DEFAULT_SIZES,
  PRIMARY_OUTPUT,
  PRIMARY_SIZE,
} from './options';

const repoRoot = process.cwd();
const sizeFileName = (size: number): string => `favicon-${size}x${size}.png`;

export interface GenerateOptions {
  input?: string;
  outputDir?: string;
  sizes?: number[];
}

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
  input = DEFAULT_INPUT,
  outputDir = DEFAULT_OUTPUT_DIR,
  sizes = DEFAULT_SIZES,
}: GenerateOptions = {}): Promise<void> {
  const outputPath = path.resolve(repoRoot, outputDir);
  const source = await readFile(path.resolve(repoRoot, input));
  const updatesPrimary =
    outputPath === path.resolve(repoRoot, DEFAULT_OUTPUT_DIR) &&
    sizes.includes(PRIMARY_SIZE);

  await mkdir(outputPath, { recursive: true });
  await Promise.all(sizes.map((size) => renderSize(source, outputPath, size)));

  if (updatesPrimary) {
    const primaryOutput = path.resolve(repoRoot, PRIMARY_OUTPUT);
    await copyFile(
      path.join(outputPath, sizeFileName(PRIMARY_SIZE)),
      primaryOutput
    );
    console.log(`Updated ${path.relative(repoRoot, primaryOutput)}`);
  }
}
