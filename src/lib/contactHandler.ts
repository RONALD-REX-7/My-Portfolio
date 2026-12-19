import {
  ContactPayloadSchema,
  checkInMemoryRateLimit,
  sanitizePlainText,
} from './contact';
import { parseServerEnv } from './env';

export function jsonContactResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isRealTurnstileSecret(secret: string): boolean {
  const trimmed = secret.trim();
  return trimmed.length > 0 && trimmed !== '1x0000000000000000000000000000000AA';
}

/**
 * Shared edge-native handler for POST /api/contact across both:
 * - Cloudflare Pages Functions (`functions/api/contact.ts`)
 * - Astro SSR dev/test endpoint (`src/pages/api/contact.ts`)
 */
export async function handleContactRequest(
  request: Request,
  cfEnv?: Record<string, string | undefined>,
  metaEnv: Record<string, string | undefined> = {},
): Promise<Response> {
  const originHeader = request.headers.get('Origin');
  if (originHeader) {
    try {
      const parsedOrigin = new URL(originHeader).origin;
      const expectedOrigin = new URL(request.url).origin;
      if (parsedOrigin !== expectedOrigin) {
        return jsonContactResponse({ ok: false, error: 'Untrusted request origin.' }, 403);
      }
    } catch {
      return jsonContactResponse({ ok: false, error: 'Malformed request origin.' }, 403);
    }
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local-dev';

  const rate = checkInMemoryRateLimit(clientIp, 5, 60_000);
  if (!rate.allowed) {
    return jsonContactResponse(
      { ok: false, error: 'Too many requests. Please wait a minute before trying again.' },
      429,
    );
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return jsonContactResponse({ ok: false, error: 'Payload too large.' }, 413);
  }

  let rawBody: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > 16_384) {
      return jsonContactResponse({ ok: false, error: 'Payload too large.' }, 413);
    }
    rawBody = JSON.parse(rawText) as unknown;
  } catch {
    return jsonContactResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const parsed = ContactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonContactResponse(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid form submission.',
      },
      400,
    );
  }

  const data = parsed.data;

  // Honeypot trap: silently accept without dispatching email
  if (data.honeypot && data.honeypot.length > 0) {
    return jsonContactResponse({ ok: true, message: 'Message received.' }, 200);
  }

  const env = parseServerEnv(cfEnv, metaEnv);
  const turnstileSecret = env.TURNSTILE_SECRET_KEY;
  const resendApiKey = env.RESEND_API_KEY;
  const fromEmail = env.CONTACT_FROM_EMAIL;
  const toEmail = env.CONTACT_TO_EMAIL;

  // Enforce Cloudflare Turnstile verification strictly when configured with a real secret key
  if (isRealTurnstileSecret(turnstileSecret)) {
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: turnstileSecret,
        response: data.turnstileToken,
        remoteip: clientIp,
      }),
    });

    if (!verifyRes.ok) {
      return jsonContactResponse(
        { ok: false, error: 'Unable to verify anti-spam challenge. Please try again.' },
        502,
      );
    }

    const verifyJson = (await verifyRes.json()) as { success?: boolean };
    if (!verifyJson.success) {
      return jsonContactResponse(
        { ok: false, error: 'Anti-spam verification failed. Please retry the check.' },
        400,
      );
    }
  }

  if (!resendApiKey || resendApiKey.startsWith('re_placeholder')) {
    return jsonContactResponse(
      {
        ok: false,
        error:
          'Email service not yet configured: add RESEND_API_KEY in Cloudflare Pages Production Environment Variables.',
      },
      503,
    );
  }

  const cleanName = sanitizePlainText(data.name).replace(/[\r\n]+/g, ' ').trim();
  const cleanEmail = sanitizePlainText(data.email).replace(/[\r\n]+/g, '').trim();
  const cleanSubject = sanitizePlainText(data.subject).replace(/[\r\n]+/g, ' ').trim();
  const cleanMessage = sanitizePlainText(data.message);

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Portfolio Contact <${fromEmail}>`,
        to: [toEmail],
        reply_to: cleanEmail,
        subject: `[Portfolio] ${cleanSubject}`,
        text: [
          'New inquiry via ronaldrex-portfolio.pages.dev portfolio',
          `Name: ${cleanName}`,
          `Email: ${cleanEmail}`,
          `Subject: ${cleanSubject}`,
          '',
          cleanMessage,
        ].join('\n'),
      }),
    });

    if (!resendRes.ok) {
      const errDetail = await resendRes.text().catch(() => '');
      return jsonContactResponse(
        {
          ok: false,
          error: errDetail.includes('domain')
            ? 'Email sender domain is unverified in Resend. Verify onboarding@resend.dev or your custom domain.'
            : 'Email provider rejected the request. Please verify your Resend API key and sender address.',
        },
        502,
      );
    }

    return jsonContactResponse({ ok: true, message: 'Message sent successfully.' }, 200);
  } catch {
    return jsonContactResponse(
      {
        ok: false,
        error: 'Unexpected error sending message. Please reach out via LinkedIn or retry shortly.',
      },
      500,
    );
  }
}
