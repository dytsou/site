export interface DiscoveryEndpoint {
  path: string;
  required: string[];
  nested?: Record<string, string[]>;
}

export const ENDPOINTS: DiscoveryEndpoint[] = [
  {
    path: '/.well-known/oauth-authorization-server',
    required: [
      'issuer',
      'authorization_endpoint',
      'token_endpoint',
      'jwks_uri',
      'grant_types_supported',
    ],
    nested: { agent_auth: ['register_uri'] },
  },
  {
    path: '/.well-known/oauth-protected-resource',
    required: ['resource', 'authorization_servers', 'scopes_supported'],
  },
  {
    path: '/.well-known/mcp/server-card.json',
    required: ['serverInfo'],
    nested: { serverInfo: ['name', 'version'] },
  },
  {
    path: '/.well-known/agent-skills/index.json',
    required: ['$schema', 'skills'],
  },
];

export function assertKeys(
  value: unknown,
  keys: readonly string[],
  label: string
): void {
  if (typeof value !== 'object' || value === null)
    throw new Error(`${label} must be an object`);
  for (const key of keys) {
    if (!(key in value)) throw new Error(`${label} missing ${key}`);
  }
}

function validateSkills(skills: unknown): void {
  if (!Array.isArray(skills) || skills.length === 0) {
    throw new Error('agent-skills index has no skills');
  }
  for (const skill of skills) {
    assertKeys(
      skill,
      ['name', 'type', 'description', 'url', 'digest'],
      'skills[]'
    );
    const { name, digest } = skill as { name: string; digest: string };
    if (!digest.startsWith('sha256:')) {
      throw new Error(`skills[${name}] digest must be sha256:{hex}`);
    }
  }
}

export function validateDocument(
  endpoint: DiscoveryEndpoint,
  doc: Record<string, unknown>
): void {
  assertKeys(doc, endpoint.required, endpoint.path);
  for (const [key, keys] of Object.entries(endpoint.nested ?? {})) {
    assertKeys(doc[key], keys, `${endpoint.path}.${key}`);
  }
  if (endpoint.path.endsWith('agent-skills/index.json'))
    validateSkills(doc.skills);
}
