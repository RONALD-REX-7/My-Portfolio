import { handleContactRequest, jsonContactResponse } from '../../src/lib/contactHandler';
import { parseServerEnv } from '../../src/lib/env';

interface PagesFunctionContext {
  request: Request;
  env: Record<string, string | undefined>;
}

/**
 * Native Cloudflare Pages Function for POST /api/contact.
 * Automatically compiled and deployed alongside static `dist/client` assets.
 */
export async function onRequestGet(context: PagesFunctionContext): Promise<Response> {
  const url = new URL(context.request.url);
  if (url.searchParams.get('health') === '1') {
    const env = parseServerEnv(context.env, {});
    return jsonContactResponse(
      {
        ok: true,
        resendConfigured: Boolean(env.RESEND_API_KEY && !env.RESEND_API_KEY.startsWith('re_placeholder')),
        turnstileConfigured: Boolean(
          env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SECRET_KEY !== '1x0000000000000000000000000000000AA',
        ),
      },
      200,
    );
  }
  return jsonContactResponse({ ok: false, error: 'Method Not Allowed. Use POST.' }, 405);
}

export async function onRequestPost(context: PagesFunctionContext): Promise<Response> {
  return handleContactRequest(context.request, context.env);
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'GET, POST, OPTIONS',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequest(): Promise<Response> {
  return jsonContactResponse({ ok: false, error: 'Method Not Allowed. Use POST.' }, 405);
}
