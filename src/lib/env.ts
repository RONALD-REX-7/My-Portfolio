import { z } from 'zod';

export const ServerEnvSchema = z.object({
  TURNSTILE_SECRET_KEY: z.string().default(''),
  RESEND_API_KEY: z.string().default(''),
  CONTACT_FROM_EMAIL: z.string().default('onboarding@resend.dev'),
  CONTACT_TO_EMAIL: z.string().default('ronaldrexch@gmail.com'),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

/** Safely parses Cloudflare Workers runtime bindings or Node/Astro env variables. */
export function parseServerEnv(
  cfEnv: Record<string, string | undefined> | undefined,
  metaEnv: Record<string, string | undefined>,
): ServerEnv {
  return ServerEnvSchema.parse({
    TURNSTILE_SECRET_KEY: cfEnv?.TURNSTILE_SECRET_KEY ?? metaEnv.TURNSTILE_SECRET_KEY ?? '',
    RESEND_API_KEY: cfEnv?.RESEND_API_KEY ?? metaEnv.RESEND_API_KEY ?? '',
    CONTACT_FROM_EMAIL:
      cfEnv?.CONTACT_FROM_EMAIL ?? metaEnv.CONTACT_FROM_EMAIL ?? 'onboarding@resend.dev',
    CONTACT_TO_EMAIL:
      cfEnv?.CONTACT_TO_EMAIL ?? metaEnv.CONTACT_TO_EMAIL ?? 'ronaldrexch@gmail.com',
  });
}
