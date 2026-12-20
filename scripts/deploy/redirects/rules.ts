const MANAGED_REF_PREFIX = 'subpath-deploy-bare-';

export interface RedirectRule {
  ref?: string;
  expression?: string;
  description?: string;
  action?: string;
  enabled?: boolean;
  action_parameters?: unknown;
}

interface RouteEntry {
  pathPrefix: string;
}

/** One permanent redirect per subpath mount, so a bare /resume lands on /resume/ at the edge. */
export function bareMountRedirectRules(
  manifest: RouteEntry[],
  origin: string
): RedirectRule[] {
  const { origin: siteOrigin, hostname } = new URL(origin);
  const rules: RedirectRule[] = [];
  for (const { pathPrefix } of manifest) {
    if (pathPrefix === '/' || !pathPrefix.endsWith('/')) continue;
    const bare = pathPrefix.slice(0, -1);
    const slug = bare.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-');
    rules.push({
      ref: `${MANAGED_REF_PREFIX}${slug}`,
      expression: `(http.host eq "${hostname}" and http.request.uri.path eq "${bare}")`,
      description: `Front door: ${bare} → ${pathPrefix}`,
      action: 'redirect',
      enabled: true,
      action_parameters: {
        from_value: {
          target_url: { value: `${siteOrigin}${pathPrefix}` },
          status_code: 308,
          preserve_query_string: true,
        },
      },
    });
  }
  return rules;
}

/** Replaces managed rules by ref and keeps every rule the deploy does not own. */
export function mergeManagedRedirectRules(
  existing: RedirectRule[],
  managed: RedirectRule[]
): RedirectRule[] {
  const managedRefs = new Set(managed.map((rule) => rule.ref));
  const kept = existing.filter(
    (rule) =>
      !rule.ref?.startsWith(MANAGED_REF_PREFIX) || managedRefs.has(rule.ref)
  );
  const byRef = new Map(kept.map((rule) => [rule.ref, rule]));
  for (const rule of managed) byRef.set(rule.ref, rule);
  return [...byRef.values()];
}
