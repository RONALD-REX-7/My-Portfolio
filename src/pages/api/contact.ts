import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import {
  ContactPayloadSchema,
  checkInMemoryRateLimit,
  sanitizePlainText,
} from '../../lib/contact';
import { parseServerEnv } from '../../lib/env';

export const prerender = false;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const POST: APIRoute = async ({ request, locals }) => {
  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local-dev';

  const rate = checkInMemoryRateLimit(clientIp, 5, 60_000);
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a minute before trying again.' },
      429,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const parsed = ContactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid form submission.',
      },
      400,
    );
  }

  const data = parsed.data;

  // Honeypot check: silently accept without sending email
  if (data.honeypot && data.honeypot.length > 0) {
    return jsonResponse({ ok: true, message: 'Message received.' }, 200);
  }

  // Resolve runtime env from Cloudflare Workers bindings or Node/Astro env
  const cfEnv = (locals as { runtime?: { env?: Record<string, string | undefined> } })?.runtime
    ?.env;
  const env = parseServerEnv(cfEnv, import.meta.env);
  const turnstileSecret = env.TURNSTILE_SECRET_KEY;
  const resendApiKey = env.RESEND_API_KEY;
  const fromEmail = env.CONTACT_FROM_EMAIL;
  const toEmail = env.CONTACT_TO_EMAIL;

  if (!turnstileSecret) {
    return jsonResponse(
      {
        ok: false,
        error: 'Verification service is not configured yet. Please email ronaldrexch@gmail.com directly.',
      },
      503,
    );
  }

  // Verify Cloudflare Turnstile token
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
    return jsonResponse(
      { ok: false, error: 'Unable to verify anti-spam challenge. Please try again.' },
      502,
    );
  }

  const verifyJson = (await verifyRes.json()) as { success?: boolean };
  if (!verifyJson.success) {
    return jsonResponse(
      { ok: false, error: 'Anti-spam verification failed. Please retry the check.' },
      400,
    );
  }

  if (!resendApiKey || resendApiKey.startsWith('re_placeholder')) {
    return jsonResponse(
      {
        ok: false,
        error:
          'Email delivery is not configured in this local environment yet. Please contact ronaldrexch@gmail.com directly.',
      },
      503,
    );
  }

  const cleanName = sanitizePlainText(data.name);
  const cleanEmail = sanitizePlainText(data.email);
  const cleanSubject = sanitizePlainText(data.subject);
  const cleanMessage = sanitizePlainText(data.message);

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: `Portfolio Contact <${fromEmail}>`,
      to: [toEmail],
      replyTo: cleanEmail,
      subject: `[Portfolio] ${cleanSubject}`,
      text: [
        `New inquiry via ronaldrex-portfolio.pages.dev portfolio`,
        `Name: ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Subject: ${cleanSubject}`,
        '',
        cleanMessage,
      ].join('\n'),
    });

    if (error) {
      return jsonResponse(
        {
          ok: false,
          error:
            'Email provider rejected the request (check sender domain verification). Please email ronaldrexch@gmail.com directly.',
        },
        502,
      );
    }

    return jsonResponse({ ok: true, message: 'Message sent successfully.' }, 200);
  } catch {
    return jsonResponse(
      {
        ok: false,
        error: 'Unexpected error sending message. Please email ronaldrexch@gmail.com directly.',
      },
      500,
    );
  }
};
