import { NextRequest, NextResponse } from 'next/server';

const RESERVED_SUBDOMAINS = new Set([
  'www',
  'app',
  'admin',
  'controlcenter',
  'api',
  'shops',
  'mail',
]);
const TUNNEL_SUFFIXES = [
  '.ngrok-free.dev',
  '.ngrok-free.app',
  '.ngrok.io',
  '.trycloudflare.com',
  '.vercel.app',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip Next.js internals, API routes, and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const hostHeader = (req.headers.get('host') || '').toLowerCase();
  const hostname = hostHeader.split(':')[0];

  // Never treat ngrok / preview tunnel domains as creator subdomains
  if (TUNNEL_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
    return NextResponse.next();
  }

  let subdomain: string | null = null;

  // Local dev: kemi.localhost:3000 or prince.localhost:3000
  if (hostname.endsWith('.localhost')) {
    const sub = hostname.slice(0, -'.localhost'.length);
    if (sub && !sub.includes('.') && !RESERVED_SUBDOMAINS.has(sub)) {
      subdomain = sub;
    }
  } else {
    // Production: prince.zivanahub.com (3+ labels on root domain)
    const parts = hostname.split('.');
    if (parts.length >= 3 && !/^\d+$/.test(parts[0])) {
      const sub = parts[0];
      if (sub && !RESERVED_SUBDOMAINS.has(sub)) {
        subdomain = sub;
      }
    }
  }

  if (subdomain && pathname === '/') {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = `/${subdomain}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
