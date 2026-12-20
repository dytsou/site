import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { assert } from '../../lib/verify';
import { runAsScript } from '../../lib/run';
import { authMd } from './auth-md';
import {
  apiCatalog,
  mcpServerCard,
  oauthAuthorizationServer,
  oauthProtectedResource,
} from './documents';
import { collectSkills } from './skills';
import { packagePath, publicDir, siteRoutesPath } from './constants';

const REQUIRED_AUTHORIZATION_FIELDS = [
  'issuer',
  'authorization_endpoint',
  'token_endpoint',
  'jwks_uri',
  'grant_types_supported',
  'response_types_supported',
] as const;

async function writeJson(relativePath: string, value: unknown): Promise<void> {
  const target = path.join(publicDir, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(value, null, 2)}\n`);
}

/** Fails when required discovery fields disappear, before any document is published. */
function assertDiscoveryMetadata(): void {
  const metadata = oauthAuthorizationServer();
  for (const key of REQUIRED_AUTHORIZATION_FIELDS) {
    assert(key in metadata, `oauth-authorization-server missing ${key}`);
  }
  assert(
    metadata.agent_auth.register_uri,
    'oauth-authorization-server missing agent_auth.register_uri'
  );
}

async function readPackageVersion(): Promise<string> {
  const { version } = JSON.parse(await readFile(packagePath, 'utf8')) as {
    version: string;
  };
  return version;
}

async function writeDocuments(
  version: string,
  skills: unknown[]
): Promise<void> {
  await writeJson(
    '.well-known/oauth-authorization-server',
    oauthAuthorizationServer()
  );
  await writeJson(
    '.well-known/oauth-protected-resource',
    oauthProtectedResource()
  );
  await writeJson('.well-known/jwks.json', { keys: [] });
  await writeJson('.well-known/mcp/server-card.json', mcpServerCard(version));
  await writeJson('.well-known/agent-skills/index.json', {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills,
  });
  await writeJson('.well-known/api-catalog', apiCatalog());
  await writeFile(path.join(publicDir, 'auth.md'), authMd());
}

export async function emitAgentDiscovery(): Promise<void> {
  await readFile(siteRoutesPath, 'utf8');
  const version = await readPackageVersion();
  const skills = await collectSkills();
  assert(
    skills.length > 0,
    'No agent skills found under public/.well-known/agent-skills/'
  );

  await writeDocuments(version, skills);
  assertDiscoveryMetadata();
  console.log(`✓ emit-agent-discovery wrote ${skills.length} skill(s)`);
}

await runAsScript(import.meta.url, emitAgentDiscovery);
