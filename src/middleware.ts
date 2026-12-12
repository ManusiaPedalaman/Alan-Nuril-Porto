import { defineMiddleware } from 'astro:middleware';

const BLOCKED_PATHS = [
  '/.env',
  '/.git',
  '/wp-admin',
  '/wp-login.php',
  '/xmlrpc.php',
  '/.aws',
  '/phpmyadmin',
  '/.well-known/security.txt',
  '/cgi-bin',
  '/config.json',
];

const BLOCKED_USER_AGENTS = [
  'sqlmap',
  'nikto',
  'masscan',
  'nmap',
  'gobuster',
  'dirbuster',
  'wpscan',
];

export const onRequest = defineMiddleware(async (context, next) => {
  // Never access live request headers while Astro prerenders static pages at build time
  if (context.isPrerendered) {
    return next();
  }

  const { request, url } = context;
  const pathname = url.pathname;
  const userAgent = (request.headers.get('user-agent') || '').toLowerCase();
  const requestId = crypto.randomUUID();

  // 1. Detect bad bots & exploitation scanners
  if (BLOCKED_USER_AGENTS.some((agent) => userAgent.includes(agent))) {
    return new Response('Access Denied: Suspicious User Agent', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  // 2. Detect path traversal & sensitive file probing
  const lowerPath = pathname.toLowerCase();
  if (
    BLOCKED_PATHS.some((blocked) => lowerPath.startsWith(blocked)) ||
    pathname.includes('..') ||
    lowerPath.includes('%2e%2e')
  ) {
    return new Response('Access Denied: Forbidden Resource', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  // 3. CSRF protection for API mutations (POST/PUT/DELETE/PATCH)
  if (
    pathname.startsWith('/api/') &&
    ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)
  ) {
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');

    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return Response.json(
            { error: 'Forbidden: Invalid Request Origin' },
            { status: 403 }
          );
        }
      } catch {
        return Response.json(
          { error: 'Forbidden: Malformed Origin Header' },
          { status: 403 }
        );
      }
    } else if (referer && host) {
      try {
        if (new URL(referer).host !== host) {
          return Response.json(
            { error: 'Forbidden: Invalid Request Referer' },
            { status: 403 }
          );
        }
      } catch {
        return Response.json(
          { error: 'Forbidden: Malformed Referer Header' },
          { status: 403 }
        );
      }
    }
  }

  const response = await next();
  const nextHeaders = new Headers(response.headers);
  nextHeaders.set('X-Request-Id', requestId);
  if (!nextHeaders.has('X-Robots-Tag')) {
    nextHeaders.set(
      'X-Robots-Tag',
      pathname.startsWith('/client-agreement')
        ? 'noindex, nofollow, noarchive'
        : 'index, follow'
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: nextHeaders,
  });
});
