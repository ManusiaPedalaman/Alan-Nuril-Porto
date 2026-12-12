import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site';
import { ALL_PROJECTS } from '@/data/projectsData';

export const prerender = true;

export const GET: APIRoute = () => {
  const baseUrl = siteConfig.url;
  const lastMod = new Date().toISOString();

  const entries = [
    { loc: baseUrl, priority: '1.0' },
    { loc: `${baseUrl}/about`, priority: '0.85' },
    { loc: `${baseUrl}/projects`, priority: '0.9' },
    { loc: `${baseUrl}/services`, priority: '0.85' },
    ...ALL_PROJECTS.map((project) => ({
      loc: `${baseUrl}/projects/${project.id}`,
      priority: '0.8',
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (item) =>
        `  <url>\n    <loc>${item.loc}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
