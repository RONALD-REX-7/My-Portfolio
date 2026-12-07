import type { APIRoute } from 'astro';
import { handleContactRequest, jsonContactResponse } from '../../lib/contactHandler';

export const prerender = false;

async function resolveRuntimeEnv(): Promise<Record<string, string | undefined>> {
  try {
    const cfSpecifier = 'cloudflare:workers';
    const cfMod = (await import(/* @vite-ignore */ cfSpecifier)) as {
      env?: Record<string, string | undefined>;
    };
    if (cfMod && typeof cfMod.env === 'object' && cfMod.env !== null) {
      return cfMod.env;
    }
  } catch {
    // Running outside Cloudflare Workers (e.g. Vitest or Node)
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

export const POST: APIRoute = async ({ request }) => {
  const cfEnv = await resolveRuntimeEnv();
  return handleContactRequest(
    request,
    cfEnv,
    import.meta.env as unknown as Record<string, string | undefined>,
  );
};

export const ALL: APIRoute = async () =>
  jsonContactResponse({ ok: false, error: 'Method Not Allowed. Use POST.' }, 405);
