const rawAssetBase =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.PUBLIC_ASSET_BASE_URL || import.meta.env?.NEXT_PUBLIC_ASSET_BASE_URL)) ||
  'https://porto-andm-assets.alanuril-andm.workers.dev';

export const ASSET_CDN_BASE = String(rawAssetBase).replace(/\/+$/, '');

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
