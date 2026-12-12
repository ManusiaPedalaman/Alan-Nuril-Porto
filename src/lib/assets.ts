export const ASSET_CDN_BASE = (
  process.env.NEXT_PUBLIC_ASSET_BASE_URL ||
  'https://porto-andm-assets.alanuril-andm.workers.dev'
).replace(/\/+$/, '');

/**
 * Resolve a static public asset path (e.g. '/audio/adzan/subuh-1.mp3')
 * to the Cloudflare R2 Worker CDN URL.
 */
export function assetUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${ASSET_CDN_BASE}${normalized}`;
}
