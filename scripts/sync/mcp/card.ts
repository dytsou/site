import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { runAsScript } from '../../lib/run';

interface ServerCard {
  serverInfo: { version: string };
}

const rootDir = process.cwd();
const packageJsonPath = path.join(rootDir, 'package.json');
const serverCardPath = path.join(
  rootDir,
  'public/.well-known/mcp/server-card.json'
);

/** Keeps the MCP server card's version in step with package.json. */
export async function syncServerCardVersion(): Promise<void> {
  const { version } = JSON.parse(await readFile(packageJsonPath, 'utf8')) as {
    version: string;
  };
  const card = JSON.parse(await readFile(serverCardPath, 'utf8')) as ServerCard;

  if (card.serverInfo.version === version) {
    console.log(`Version already in sync: ${version}`);
    return;
  }
  card.serverInfo.version = version;
  await writeFile(serverCardPath, `${JSON.stringify(card, null, 2)}\n`);
  console.log(`Updated server-card.json version to ${version}`);
}

await runAsScript(import.meta.url, syncServerCardVersion);
