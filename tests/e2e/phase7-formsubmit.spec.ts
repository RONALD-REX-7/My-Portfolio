import { expect, test } from '@playwright/test';

test.describe('Phase 7 — FormSubmit Contact Form & CSP Verification', () => {
  test('P7-01: Contact form renders accessible FormSubmit fields, honeypot, privacy notice, and HTML POST fallback', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();

    const form = contact.locator('form[data-hydrated="true"]');
    await expect(form).toBeVisible();
    await expect(form).toHaveAttribute('method', /post/i);
    await expect(form).toHaveAttribute(
      'action',
      /^https:\/\/formsubmit\.co\/(ronaldrexch@gmail\.com|99cf63248af830fb03a917997d03a47f)$/,
    );

    // Required inputs + hidden FormSubmit metadata & honeypot
    await expect(form.locator('input[name="name"][required]')).toBeVisible();
    await expect(form.locator('input[name="email"][type="email"][required]')).toBeVisible();
    await expect(form.locator('input[name="subject"][required]')).toBeVisible();
    await expect(form.locator('textarea[name="message"][required]')).toBeVisible();
    await expect(form.locator('input[name="_honey"]')).toHaveCount(1);
    await expect(form.locator('input[name="_template"][value="table"]')).toHaveCount(1);

    // Privacy notice visible inside contact section
    await expect(contact).toContainText(/FormSubmit/i);
    await expect(contact).toContainText(/never shared or tracked/i);
  });

  test('P7-02: FormSubmit AJAX submission handles validation, duplicate-click guard, success string, and errors without sending test spam', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();

    const form = contact.locator('form[data-hydrated="true"]');
    await expect(form).toBeVisible();

    let ajaxRequestCount = 0;
    let capturedBody: Record<string, unknown> | null = null;

    await page.route('https://formsubmit.co/ajax/**', async (route) => {
      ajaxRequestCount += 1;
      const postData = route.request().postDataJSON() as Record<string, unknown>;
      capturedBody = postData;
      // Delay briefly to exercise duplicate-submission prevention lock
      await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: 'true', message: 'Form submitted successfully' }),
      });
    });

    await form.locator('input[name="name"]').fill('Recruiter QA');
    await form.locator('input[name="email"]').fill('recruiter@example.com');
    await form.locator('input[name="subject"]').fill('Embedded Internship Inquiry');
    await form.locator('textarea[name="message"]').fill('Testing FormSubmit progressive submission cleanly.');

    const submitBtn = form.getByRole('button', { name: /send message/i });
    await submitBtn.evaluate((btn) => {
      const button = btn as HTMLButtonElement;
      button.click();
      button.click();
    });

    await expect(form.getByRole('status')).toContainText(/your message has been sent/i);
    expect(ajaxRequestCount).toBe(1);
    expect(capturedBody).toMatchObject({
      name: 'Recruiter QA',
      email: 'recruiter@example.com',
      subject: 'Embedded Internship Inquiry',
      _template: 'table',
      _captcha: 'false',
      _honey: '',
    });

    // Inputs cleared on verified success
    await expect(form.locator('input[name="name"]')).toHaveValue('');
    await expect(form.locator('textarea[name="message"]')).toHaveValue('');

    // Error state preserves user draft cleanly
    await page.unroute('https://formsubmit.co/ajax/**');
    await page.route('https://formsubmit.co/ajax/**', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ success: 'false', message: 'This form needs Activation.' }),
      });
    });

    await form.locator('input[name="name"]').fill('Second Tester');
    await form.locator('input[name="email"]').fill('second@example.com');
    await form.locator('input[name="subject"]').fill('Activation Check');
    await form.locator('textarea[name="message"]').fill('Verifying pending activation error fallback copy.');
    await submitBtn.click();

    await expect(form.getByRole('status')).toContainText(/awaiting email confirmation/i);
    await expect(form.locator('textarea[name="message"]')).toHaveValue(
      'Verifying pending activation error fallback copy.',
    );
  });
});
