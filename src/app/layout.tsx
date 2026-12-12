import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { siteConfig } from '@/config/site';
import { ASSET_CDN_BASE, assetUrl } from '@/lib/assets';
import { Navbar } from '@/components/layout/Navbar';
import { DisableContextMenu } from '@/components/layout/DisableContextMenu';
import { RefreshToHomeRedirect } from '@/components/layout/RefreshToHomeRedirect';
import { TacticalPreloader } from '@/components/layout/TacticalPreloader';
import { RouteTransitionLoader } from '@/components/layout/RouteTransitionLoader';
import { AmbientStarfield } from '@/components/webgl/AmbientStarfield';
import { LanguageProvider } from '@/context/LanguageContext';

const ragick = localFont({
  src: [
    {
      path: './fonts/Ragick-Light.ttf',
      weight: '100 350',
      style: 'normal',
    },
    {
      path: './fonts/Ragick-Regular.ttf',
      weight: '400 900',
      style: 'normal',
    },
  ],
  variable: '--font-ragick',
  display: 'block',
});

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: [
      { url: assetUrl('/brand/favicon.svg?v=3'), type: 'image/svg+xml' },
    ],
    shortcut: [assetUrl('/brand/favicon.svg?v=3')],
    apple: [assetUrl('/brand/favicon.svg?v=3')],
  },
  keywords: [
    'Creative Developer',
    'Awwwards Portfolio',
    'Typographic Brutalism',
    'Ragick Typography',
    'WebGL Portfolio',
    'Full-Stack Developer',
    'Next.js Portfolio',
    'ANDM',
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    creator: '@andm',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={ragick.variable}>
      <head>
        <link rel="preconnect" href={ASSET_CDN_BASE} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={ASSET_CDN_BASE} />
      </head>
      <body className={ragick.className}>
        <LanguageProvider>
          <DisableContextMenu />
          <RefreshToHomeRedirect />
          <TacticalPreloader />
          <RouteTransitionLoader />
          <div className="grain-overlay" aria-hidden="true" />
          <AmbientStarfield />
          <Navbar />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
