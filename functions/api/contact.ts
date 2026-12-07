import { handleContactRequest, jsonContactResponse } from '../../src/lib/contactHandler';

interface PagesFunctionContext {
  request: Request;
  env: Record<string, string | undefined>;
}

/**
 * Native Cloudflare Pages Function for POST /api/contact.
 * Automatically compiled and deployed alongside static `dist/client` assets.
 */
export async function onRequestPost(context: PagesFunctionContext): Promise<Response> {
  return handleContactRequest(context.request, context.env);
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequest(): Promise<Response> {
  return jsonContactResponse({ ok: false, error: 'Method Not Allowed. Use POST.' }, 405);
}
