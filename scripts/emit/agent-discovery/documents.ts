import { SITE_URL } from './constants';

export function oauthAuthorizationServer() {
  return {
    issuer: SITE_URL,
    authorization_endpoint: `${SITE_URL}/oauth2/authorize`,
    token_endpoint: `${SITE_URL}/oauth2/token`,
    jwks_uri: `${SITE_URL}/.well-known/jwks.json`,
    grant_types_supported: ['client_credentials'],
    response_types_supported: ['token'],
    token_endpoint_auth_methods_supported: ['none'],
    scopes_supported: ['site.read'],
    agent_auth: {
      skill: `${SITE_URL}/auth.md`,
      register_uri: `${SITE_URL}/agent/identity`,
      identity_types_supported: ['anonymous'],
      anonymous: {
        credential_types_supported: ['none'],
      },
      claim_uri: `${SITE_URL}/agent/identity/claim`,
    },
  };
}

export function oauthProtectedResource() {
  return {
    resource: `${SITE_URL}/`,
    resource_name: 'Dong-You Tsou',
    authorization_servers: [SITE_URL],
    scopes_supported: ['site.read'],
    bearer_methods_supported: ['header'],
  };
}

export function mcpServerCard(version: string) {
  return {
    serverInfo: {
      name: 'dy.tsou.me',
      version,
    },
    description:
      'Personal portfolio with in-browser WebMCP tools for navigation, project search, experiences, and contact info.',
    url: `${SITE_URL}/`,
    transport: {
      type: 'webmcp',
      endpoint: `${SITE_URL}/`,
    },
    capabilities: {
      tools: true,
    },
  };
}

const API_CATALOG_ITEMS = [
  {
    href: `${SITE_URL}/sitemap.xml`,
    rel: 'service-desc',
    title: 'Site pages and update frequency',
  },
  {
    href: `${SITE_URL}/robots.txt`,
    rel: 'service-desc',
    title: 'Crawler policy',
  },
  {
    href: `${SITE_URL}/.well-known/oauth-protected-resource`,
    rel: 'oauth-protected-resource',
    title: 'OAuth protected resource metadata',
  },
  {
    href: `${SITE_URL}/.well-known/oauth-authorization-server`,
    rel: 'oauth-authorization-server',
    title: 'OAuth authorization server metadata',
  },
  {
    href: `${SITE_URL}/.well-known/mcp/server-card.json`,
    rel: 'mcp-server-card',
    title: 'MCP server card',
  },
  {
    href: `${SITE_URL}/.well-known/agent-skills/index.json`,
    rel: 'agent-skills',
    title: 'Agent skills discovery index',
  },
  {
    href: `${SITE_URL}/auth.md`,
    rel: 'agent-auth',
    title: 'Agent registration and authentication',
  },
];

export function apiCatalog() {
  return { linkset: [{ anchor: `${SITE_URL}/`, item: API_CATALOG_ITEMS }] };
}
