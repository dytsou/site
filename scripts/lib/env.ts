import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { parseEnv } from 'node:util';

export type EnvRecord = Record<string, string | undefined>;

/** Parses a dotenv file with Node's own parser; a missing file yields no values. */
export async function readDotEnv(
  filePath: string = path.join(process.cwd(), '.env')
): Promise<EnvRecord> {
  try {
    return parseEnv(await readFile(filePath, 'utf8'));
  } catch {
    return {};
  }
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}
