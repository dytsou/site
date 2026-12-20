import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { errorMessage } from './errors';

/** True only when `moduleUrl` is the file Node was started with, so importing a script has no effect. */
function isEntryModule(moduleUrl: string): boolean {
  const entry = process.argv[1];
  return (
    entry !== undefined && fileURLToPath(moduleUrl) === path.resolve(entry)
  );
}

/** Runs a script entry point; failures print their message and set a non-zero exit code. */
export async function runScript(main: () => Promise<void>): Promise<void> {
  try {
    await main();
  } catch (error) {
    console.error(errorMessage(error));
    process.exitCode = 1;
  }
}

/** Runs a verifier; failures print only the verifier name, never the details. */
export async function runVerifier(
  name: string,
  main: () => Promise<void>
): Promise<void> {
  try {
    await main();
  } catch {
    console.error(`${name} failed`);
    process.exitCode = 1;
  }
}

export async function runAsScript(
  moduleUrl: string,
  main: () => Promise<void>
): Promise<void> {
  if (isEntryModule(moduleUrl)) await runScript(main);
}

export async function runAsVerifier(
  moduleUrl: string,
  name: string,
  main: () => Promise<void>
): Promise<void> {
  if (isEntryModule(moduleUrl)) await runVerifier(name, main);
}
