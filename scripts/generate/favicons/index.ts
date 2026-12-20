import process from 'node:process';
import { errorMessage } from '../../lib/errors';
import { runAsScript } from '../../lib/run';
import { generateFavicons } from './generate';
import { parseFaviconArgs } from './options';
import { usage } from './usage';

async function main(): Promise<void> {
  try {
    const options = parseFaviconArgs(process.argv.slice(2));
    if (options.help) {
      console.log(usage());
      return;
    }
    await generateFavicons({ sizes: options.sizes });
  } catch (error) {
    console.error(errorMessage(error));
    console.error(`\n${usage()}`);
    process.exitCode = 1;
  }
}

await runAsScript(import.meta.url, main);
