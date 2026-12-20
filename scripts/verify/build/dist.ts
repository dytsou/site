import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

export const distDir = path.join(process.cwd(), 'dist');

export function readDist(
  relativePath: string,
  dir: string = distDir
): Promise<string> {
  return readFile(path.join(dir, relativePath), 'utf8');
}

/** Every file under `dir`, as slash-separated paths relative to it. */
export async function listFiles(
  dir: string = distDir,
  prefix = ''
): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      return entry.isDirectory()
        ? listFiles(path.join(dir, entry.name), relative)
        : [relative];
    })
  );
  return nested.flat();
}

export function routeToHtmlPath(routePath: string): string {
  return routePath === '/' ? 'index.html' : `${routePath.slice(1)}/index.html`;
}
