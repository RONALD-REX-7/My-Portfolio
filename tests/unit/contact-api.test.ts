import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../src/pages/api/contact';
import { onRequest, onRequestPost } from '../../functions/api/contact';

function makeRequest(body: unknown, ip = '198.51.100.10'): Request {
  return new Request('http://127.0.0.1/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'CF-Connecting-IP': ip,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/contact (Astro SSR & Cloudflare Pages Function)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 on invalid JSON', async () => {
    const res = await POST({
      request: makeRequest('not-json', '198.51.100.11'),
      locals: {},
    } as never);
    expect(res.status).toBe(400);
  });

  it('returns 400 on invalid form payload', async () => {
    const res = await POST({
      request: makeRequest(
        { name: 'A', email: 'bad', subject: 'x', message: 'short', turnstileToken: '' },
        '198.51.100.12',
      ),
      locals: {},
    } as never);
    expect(res.status).toBe(400);
  });

  it('silently accepts honeypot submissions with 200 without dispatching email', async () => {
    const res = await POST({
      request: makeRequest(
        {
          name: 'Bot User',
          email: 'bot@example.com',
          subject: 'Spam Subject',
          message: 'Automated spam message content here.',
          turnstileToken: 'token-123',
          consentAccepted: true,
          honeypot: 'http://spam.example.com',
        },
        '198.51.100.13',
      ),
      locals: {},
    } as never);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok?: boolean };
    expect(json.ok).toBe(true);
  });

  it('returns 503 with clear RESEND_API_KEY message when RESEND_API_KEY is missing (Turnstile optional)', async () => {
    const res = await onRequestPost({
      request: makeRequest(
        {
          name: 'Valid User',
          email: 'user@example.com',
          subject: 'Internship Inquiry',
          message: 'Hello, we would like to connect regarding an ECE internship.',
          turnstileToken: 'direct-api-token',
          consentAccepted: true,
          honeypot: '',
        },
        '198.51.100.14',
      ),
      env: { TURNSTILE_SECRET_KEY: '', RESEND_API_KEY: '' },
    });
    expect(res.status).toBe(503);
    const json = (await res.json()) as { ok?: boolean; error?: string };
    expect(json.ok).toBe(false);
    expect(json.error).toContain('RESEND_API_KEY');
  });

  it('dispatches email cleanly via Resend REST API when RESEND_API_KEY is set without Turnstile', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ id: 'email_123' }), { status: 200 }));

    const res = await onRequestPost({
      request: makeRequest(
        {
          name: 'Recruiter QA',
          email: 'recruiter@example.com',
          subject: 'Embedded Systems Role',
          message: 'Interested in discussing your portfolio projects.',
          turnstileToken: 'direct-api-token',
          consentAccepted: true,
          honeypot: '',
        },
        '198.51.100.15',
      ),
      env: {
        RESEND_API_KEY: 're_test_valid_key',
        CONTACT_FROM_EMAIL: 'onboarding@resend.dev',
        CONTACT_TO_EMAIL: 'ronaldrexch@gmail.com',
      },
    });

    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok?: boolean; message?: string };
    expect(json.ok).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe('https://api.resend.com/emails');
  });

  it('rejects contact submission when consentAccepted is missing or false', async () => {
    const res = await onRequestPost({
      request: makeRequest(
        {
          name: 'Valid User',
          email: 'user@example.com',
          subject: 'Inquiry',
          message: 'Hello, I would like to discuss a project.',
          turnstileToken: 'direct-api-token',
          consentAccepted: false,
          honeypot: '',
        },
        '198.51.100.16',
      ),
      env: {},
    });
    expect(res.status).toBe(400);
  });

  it('returns JSON 405 for non-POST requests on Pages Function', async () => {
    const res = await onRequest();
    expect(res.status).toBe(405);
    const json = (await res.json()) as { ok?: boolean; error?: string };
    expect(json.ok).toBe(false);
  });

  it('rejects untrusted cross-origin POST /api/contact requests with 403', async () => {
    const req = new Request('http://127.0.0.1/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example.com',
        'CF-Connecting-IP': '198.51.100.17',
      },
      body: JSON.stringify({}),
    });
    const res = await onRequestPost({ request: req, env: {} });
    expect(res.status).toBe(403);
  });

  it('rejects oversized POST /api/contact payloads exceeding 16KB with 413', async () => {
    const req = new Request('http://127.0.0.1/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.18',
      },
      body: JSON.stringify({ message: 'x'.repeat(17_000) }),
    });
    const res = await onRequestPost({ request: req, env: {} });
    expect(res.status).toBe(413);
  });
});
