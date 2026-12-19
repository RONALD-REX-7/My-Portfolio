import { z } from 'zod';

export const ContactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .email('Please enter a valid email address.')
    .trim()
    .max(150, 'Email must be 150 characters or fewer.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Please enter a subject (at least 3 characters).')
    .max(160, 'Subject must be 160 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message (at least 10 characters).')
    .max(3000, 'Message must be 3000 characters or fewer.'),
  turnstileToken: z.string().trim().min(1, 'Please complete the verification check.'),
  consentAccepted: z.literal(true, {
    error: 'Please confirm consent to process your inquiry.',
  }),
  honeypot: z.string().optional().default(''),
});

export type ContactPayload = z.infer<typeof ContactPayloadSchema>;

/** Strip ASCII control characters for safe plain-text email dispatch. */
export function sanitizePlainText(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += input[i];
    }
  }
  return out.trim();
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight per-isolate rate limiter (defense-in-depth alongside Cloudflare Edge Rate Limiting).
 * Allows `maxRequests` per `windowMs` per client IP.
 */
export function checkInMemoryRateLimit(
  clientKey: string,
  maxRequests = 5,
  windowMs = 60_000,
  now = Date.now(),
): { allowed: boolean; remaining: number } {
  const existing = rateLimitStore.get(clientKey);
  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(clientKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  existing.count += 1;
  return { allowed: true, remaining: maxRequests - existing.count };
}
