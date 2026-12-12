import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async () => {
  return Response.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'portfolio-api',
      framework: 'astro',
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
};
