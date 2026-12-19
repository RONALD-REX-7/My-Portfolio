import { expect, test } from '@playwright/test';

test.describe('Phase 7 & V2 — /api/contact (Resend + Turnstile) & Zero Direct-Email Exposure', () => {
  test('P7-01: Contact form posts to /api/contact, has honeypot, and excludes Direct email text', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();

    const form = contact.locator('form[data-hydrated="true"]');
    await expect(form).toBeVisible();
    await expect(form).toHaveAttribute('method', /post/i);
    await expect(form).toHaveAttribute('action', '/api/contact');

    await expect(form.locator('input[name="name"][required]')).toBeVisible();
    await expect(form.locator('input[name="email"][type="email"][required]')).toBeVisible();
    await expect(form.locator('input[name="subject"][required]')).toBeVisible();
    await expect(form.locator('textarea[name="message"][required]')).toBeVisible();
    await expect(form.locator('input[name="honeypot"]')).toHaveCount(1);
    await expect(form.locator('input[name="consentAccepted"][required]')).toBeVisible();

    await expect(contact).not.toContainText(/direct email/i);
    await expect(contact).not.toContainText('ronaldrexch@gmail.com');
  });

  test('P7-02: /api/contact submission handles validation, duplicate-click guard, success, and error responses cleanly', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();

    const form = contact.locator('form[data-hydrated="true"]');
    await expect(form).toBeVisible();

    let apiCallCount = 0;
    let capturedBody: Record<string, unknown> | null = null;

    await page.route('**/api/contact', async (route) => {
      apiCallCount += 1;
      capturedBody = route.request().postDataJSON() as Record<string, unknown>;
      await new Promise((r) => setTimeout(r, 250));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, message: 'Message delivered. Thank you for reaching out.' }),
      });
    });

    await form.locator('input[name="name"]').fill('Recruiter QA');
    await form.locator('input[name="email"]').fill('recruiter@example.com');
    await form.locator('input[name="subject"]').fill('Embedded Internship Inquiry');
    await form.locator('textarea[name="message"]').fill('Testing Cloudflare /api/contact submission cleanly.');
    await form.locator('input[name="consentAccepted"]').check();

    const submitBtn = form.getByRole('button', { name: /send message/i });
    await submitBtn.evaluate((btn) => {
      const button = btn as HTMLButtonElement;
      button.click();
      button.click();
    });

    await expect(form.getByRole('status')).toContainText(/message delivered/i);
    expect(apiCallCount).toBe(1);
    expect(capturedBody).toMatchObject({
      name: 'Recruiter QA',
      email: 'recruiter@example.com',
      subject: 'Embedded Internship Inquiry',
      honeypot: '',
    });

    await expect(form.locator('input[name="name"]')).toHaveValue('');
    await expect(form.locator('textarea[name="message"]')).toHaveValue('');

    // Error state preserves user draft
    await page.unroute('**/api/contact');
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: 'Email delivery unavailable in test mode.' }),
      });
    });

    await form.locator('input[name="name"]').fill('Second Tester');
    await form.locator('input[name="email"]').fill('second@example.com');
    await form.locator('input[name="subject"]').fill('Error Guard Check');
    await form.locator('textarea[name="message"]').fill('Verifying draft preservation on API error.');
    await form.locator('input[name="consentAccepted"]').check();
    await submitBtn.click();

    await expect(form.getByRole('alert')).toContainText(/email delivery unavailable/i);
    await expect(form.locator('input[name="name"]')).toHaveValue('Second Tester');
  });
});
