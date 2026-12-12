import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

const siteUrl = (
  process.env.PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://andm-portfolio.example.com'
).replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  adapter: vercel(),
  integrations: [react()],
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  compressHTML: true,
  vite: {
    resolve: {
      alias: {
        '@': '/src',
      },
    },
    build: {
      cssCodeSplit: true,
    },
  },
});
