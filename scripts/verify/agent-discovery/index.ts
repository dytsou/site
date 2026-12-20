import { parseArgs } from 'node:util';
import { runAsScript } from '../../lib/run';
import { verifyAgentDiscovery } from './check';

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { local: { type: 'boolean' } },
    strict: true,
  });
  await verifyAgentDiscovery({ local: values.local ?? false });
}

await runAsScript(import.meta.url, main);
