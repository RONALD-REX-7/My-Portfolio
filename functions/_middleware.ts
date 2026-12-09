interface PagesMiddlewareContext {
  request: Request;
  next: () => Promise<Response>;
}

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

/**
 * Native Cloudflare Pages edge middleware providing exploit-probe rejection
 * and automated scraper deterrence across live static and dynamic Pages routes.
 */
export async function onRequest(context: PagesMiddlewareContext): Promise<Response> {
  const { request } = context;
  const url = new URL(request.url);
  const lowerPath = url.pathname.toLowerCase();

  if (BLOCKED_PROBE_SEGMENTS.some((seg) => lowerPath === seg || lowerPath.startsWith(`${seg}/`))) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  const ua = request.headers.get('user-agent') ?? '';
  if (ua && BLOCKED_AUTOMATION_UA.test(ua)) {
    return new Response('Forbidden', {
      status: 403,
      headers: {
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  return context.next();
}
