import { defineMiddleware } from 'astro:middleware';
import { checkInMemoryRateLimit } from './lib/contact';

const BLOCKED_PROBE_SEGMENTS = [
  '/.env',
  '/.git',
  '/.aws',
  '/.ssh',
  '/.ds_store',
  '/wp-login',
  '/wp-admin',
  '/wp-content',
  '/xmlrpc.php',
  '/phpmyadmin',
  '/cgi-bin',
  '/server-status',
];

const BLOCKED_AUTOMATION_UA =
  /\b(httrack|winhttrack|webcopier|sitesucker|offline\s*explorer|teleport|cyotek|webzip|blackwidow|pavuk|wget|nikto|sqlmap|masscan|zgrab|acunetix|nessus|nuclei|gobuster|ffuf|dirbuster|wfuzz)\b/i;

const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-DNS-Prefetch-Control': 'off',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const lowerPath = url.pathname.toLowerCase();

  // 1. Block known scanner/reconnaissance paths immediately
  if (BLOCKED_PROBE_SEGMENTS.some((seg) => lowerPath === seg || lowerPath.startsWith(`${seg}/`))) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        ...SECURITY_HEADERS,
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  // 2. Block aggressive site cloning & security-probe automation agents
  const ua = request.headers.get('user-agent') ?? '';
  if (ua && BLOCKED_AUTOMATION_UA.test(ua)) {
    return new Response('Forbidden', {
      status: 403,
      headers: {
        ...SECURITY_HEADERS,
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  // 3. Apply edge isolate rate limiting on API and dynamic runtime routes
  if (lowerPath.startsWith('/api/')) {
    const clientIp =
      request.headers.get('CF-Connecting-IP') ||
      request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
      'local-edge';
    const rate = checkInMemoryRateLimit(`edge:${clientIp}`, 20, 60_000);
    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Rate limit exceeded. Please retry in 60 seconds.' }),
        {
          status: 429,
          headers: {
            ...SECURITY_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
            'Retry-After': '60',
            'Cache-Control': 'no-store',
          },
        },
      );
    }

    // Same-origin enforcement for mutating API requests in deployed environments
    if (request.method === 'POST') {
      const origin = request.headers.get('origin');
      if (origin) {
        let originHost = '';
        try {
          originHost = new URL(origin).host;
        } catch {
          originHost = '';
        }
        if (originHost && originHost !== url.host) {
          return new Response(JSON.stringify({ ok: false, error: 'Cross-origin request blocked.' }), {
            status: 403,
            headers: {
              ...SECURITY_HEADERS,
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          });
        }
      }
    }
  }

  const response = await next();
  const patchedHeaders = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!patchedHeaders.has(k)) {
      patchedHeaders.set(k, v);
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: patchedHeaders,
  });
});
