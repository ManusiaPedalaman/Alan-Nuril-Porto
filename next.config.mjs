/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';
const assetCdnOrigin = (
  process.env.NEXT_PUBLIC_ASSET_BASE_URL ||
  'https://porto-andm-assets.alanuril-andm.workers.dev'
).replace(/\/+$/, '');
const assetCdnHost = new URL(assetCdnOrigin).hostname;

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' ${isDev ? "'unsafe-eval' " : ''}'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' ${assetCdnOrigin} blob: data: https:;
  media-src 'self' ${assetCdnOrigin} blob:;
  font-src 'self' https://fonts.gstatic.com ${assetCdnOrigin} data:;
  connect-src 'self' ${assetCdnOrigin};
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
  object-src 'none';
  ${isDev ? '' : 'upgrade-insecure-requests;'}
`.replace(/\s{2,}/g, ' ').trim();

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy,
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'Cross-Origin-Opener-Policy',
    value: 'same-origin',
  },
  {
    key: 'Cross-Origin-Resource-Policy',
    value: 'same-origin',
  },
];

const immutableCacheHeaders = [
  {
    key: 'Cache-Control',
    value: 'public, max-age=31536000, immutable',
  },
];

const nextConfig = {
  // Sembunyikan informasi teknologi server dari response header
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: assetCdnHost,
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        source: '/projects/:path(.*\\.(?:jpg|jpeg|png|webp|avif|svg|gif|ico))',
        headers: immutableCacheHeaders,
      },
      {
        source: '/audio/:path*',
        headers: immutableCacheHeaders,
      },
      {
        source: '/maps/:path*',
        headers: immutableCacheHeaders,
      },
      {
        source: '/brand/:path*',
        headers: immutableCacheHeaders,
      },
      {
        source: '/fonts/:path*',
        headers: immutableCacheHeaders,
      },
    ];
  },
};

export default nextConfig;
