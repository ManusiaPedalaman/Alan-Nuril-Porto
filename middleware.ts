import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Daftar path mencurigakan yang sering di-probe oleh bot/scanners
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

// Daftar user-agent scanner atau exploit tools yang umum
const BLOCKED_USER_AGENTS = [
  'sqlmap',
  'nikto',
  'masscan',
  'nmap',
  'gobuster',
  'dirbuster',
  'wpscan',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userAgent = (request.headers.get('user-agent') || '').toLowerCase();
  const requestId = crypto.randomUUID();

  // 1. Deteksi Bad Bots & Exploitation Scanners
  const isMaliciousAgent = BLOCKED_USER_AGENTS.some((agent) =>
    userAgent.includes(agent)
  );
  if (isMaliciousAgent) {
    return new NextResponse('Access Denied: Suspicious User Agent', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  // 2. Deteksi Path Traversal & Sensitive File Probing
  const isMaliciousPath =
    BLOCKED_PATHS.some((path) => pathname.toLowerCase().startsWith(path)) ||
    pathname.includes('..') ||
    pathname.includes('%2e%2e');

  if (isMaliciousPath) {
    return new NextResponse('Access Denied: Forbidden Resource', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  // 3. CSRF Protection untuk Mutasi API (POST/PUT/DELETE/PATCH)
  if (
    pathname.startsWith('/api/') &&
    ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)
  ) {
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');

    // Pastikan request origin atau referer sesuai dengan host domain sendiri
    if (origin) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json(
            { error: 'Forbidden: Invalid Request Origin' },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'Forbidden: Malformed Origin Header' },
          { status: 403 }
        );
      }
    } else if (referer) {
      try {
        const refererHost = new URL(referer).host;
        if (refererHost !== host) {
          return NextResponse.json(
            { error: 'Forbidden: Invalid Request Referer' },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'Forbidden: Malformed Referer Header' },
          { status: 403 }
        );
      }
    }
  }

  // 4. Teruskan request dengan header keamanan tambahan & Request-ID
  const response = NextResponse.next();
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('X-Robots-Tag', 'index, follow');

  return response;
}

// Hanya jalankan middleware pada rute yang relevan, kecualikan static assets
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static files (.svg, .png, .jpg, etc)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ttf|otf|woff|woff2|mp3|wav)$).*)',
  ],
};
