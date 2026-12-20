import {
  requireHeatmapOwner,
  privateMethodResponse,
  privateResponse,
} from '../_shared/access';
import type { Env } from '../env';

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const denied = await requireHeatmapOwner(request, env);
  if (denied) return denied;
  const method = privateMethodResponse(request);
  if (method) return method;
  try {
    return privateResponse(await next(), request);
  } catch {
    console.error('heatmap_private_page_unavailable');
    return privateResponse(
      new Response('Service unavailable', { status: 503 }),
      request
    );
  }
};
