/**
 * Bindings and secrets available to Cloudflare Pages Functions. Optional
 * fields are validated at the point of use; handlers fail closed when a
 * binding is missing or malformed.
 */
export interface Env {
  AI: Ai;
  CLICK_EVENTS?: AnalyticsEngineDataset;
  HEATMAP_DATASET?: string;
  HEATMAP_ACCOUNT_ID?: string;
  HEATMAP_READ_TOKEN?: string;
  HEATMAP_WEB_ANALYTICS_TOKEN?: string;
  HEATMAP_WEB_ANALYTICS_SITE_TAG?: string;
  HEATMAP_WEB_ANALYTICS_HOST?: string;
  HEATMAP_ACCESS_ISSUER?: string;
  HEATMAP_ACCESS_AUD?: string;
  HEATMAP_OWNER_EMAILS?: string;
  HEATMAP_PUBLIC_ORIGINS?: string;
}
