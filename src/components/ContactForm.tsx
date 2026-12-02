import { useEffect, useRef, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

interface ContactFormProps {
  recipientEmail: string;
  formSubmitTarget?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm({ recipientEmail, formSubmitTarget }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [invalidField, setInvalidField] = useState<'name' | 'email' | 'subject' | 'message' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const inFlightRef = useRef(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const target = (formSubmitTarget?.trim() || recipientEmail).trim();
  const safeTarget = target.includes('@') ? target : encodeURIComponent(target);
  const htmlAction = `https://formsubmit.co/${safeTarget}`;
  const ajaxAction = `https://formsubmit.co/ajax/${safeTarget}`;
  const formattedSubject = subject.trim()
    ? `[Portfolio Inquiry] ${subject.trim()}`
    : 'New Portfolio Inquiry';

  async function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current || status === 'submitting') return;

    setFeedback('');
    setInvalidField(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatus('error');
      setInvalidField('name');
      setFeedback('Please enter your name (at least 2 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus('error');
      setInvalidField('email');
      setFeedback('Please enter a valid email address.');
      return;
    }
    if (trimmedSubject.length < 3) {
      setStatus('error');
      setInvalidField('subject');
      setFeedback('Please enter a subject (at least 3 characters).');
      return;
    }
    if (trimmedMessage.length < 10) {
      setStatus('error');
      setInvalidField('message');
      setFeedback('Please enter a message (at least 10 characters).');
      return;
    }

    // Silent honeypot drop for automated bot fills without network submission
    if (honeypot.trim().length > 0) {
      setStatus('success');
      setFeedback('Your message has been sent. Thank you for reaching out.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setHoneypot('');
      return;
    }

    inFlightRef.current = true;
    setStatus('submitting');

    try {
      const response = await fetch(ajaxAction, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          _subject: formattedSubject,
          _replyto: trimmedEmail,
          _template: 'table',
          _captcha: 'false',
          _honey: honeypot,
        }),
      });

      let result: { success?: boolean | string; message?: string } = {};
      try {
        result = (await response.json()) as { success?: boolean | string; message?: string };
      } catch {
        result = {};
      }

      const succeeded = response.ok && (result.success === true || result.success === 'true');
      if (!succeeded) {
        const needsActivation =
          typeof result.message === 'string' && /activate|activation/i.test(result.message);
        setStatus('error');
        setFeedback(
          needsActivation
            ? `Form delivery is awaiting email confirmation. Please email ${recipientEmail} directly.`
            : `Unable to send right now. Please email ${recipientEmail} directly.`,
        );
        return;
      }

      setStatus('success');
      setFeedback('Your message has been sent. Thank you for reaching out.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback(`Network error. Please email ${recipientEmail} directly.`);
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <form
      action={htmlAction}
      method="POST"
      onSubmit={handleSubmit}
      noValidate
      data-hydrated={hydrated ? 'true' : undefined}
      className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 shadow-[var(--shadow-sm)] sm:p-8"
      aria-label="Contact Ronald Rex C H"
    >
      {/* FormSubmit configuration metadata for progressive HTML POST fallback */}
      <input type="hidden" name="_subject" value={formattedSubject} />
      <input type="hidden" name="_template" value="table" />

      {/* Hidden FormSubmit honeypot field for automated bot deterrence */}
      <div hidden aria-hidden="true">
        <label htmlFor="contact-honey">Leave this field empty</label>
        <input
          id="contact-honey"
          name="_honey"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
            Name <span className="text-[var(--copper-ink)]">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            aria-invalid={invalidField === 'name' ? 'true' : undefined}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
            Email <span className="text-[var(--copper-ink)]">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            aria-invalid={invalidField === 'email' ? 'true' : undefined}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
          Subject <span className="text-[var(--copper-ink)]">*</span>
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          minLength={3}
          aria-invalid={invalidField === 'subject' ? 'true' : undefined}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Internship inquiry, Embedded/IoT role, or collaboration"
          className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
          Message <span className="text-[var(--copper-ink)]">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          minLength={10}
          aria-invalid={invalidField === 'message' ? 'true' : undefined}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share details about the opportunity, project, or question..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--ink-muted)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--blue-accent)]" aria-hidden="true" />
        <span>
          Submissions are delivered via FormSubmit directly to {recipientEmail} for inquiry replies only - never shared or tracked across external marketing lists.
        </span>
      </p>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm ${
            status === 'success'
              ? 'bg-[var(--status-verified-bg)] text-[var(--status-verified-ink)]'
              : 'bg-[var(--status-error-bg)] text-[var(--status-error-ink)]'
          }`}
        >
          {status === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={status === 'submitting'}
          aria-busy={status === 'submitting' ? 'true' : undefined}
          data-magnetic
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--navy-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-on-navy)] transition hover:bg-[var(--blue-accent)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {status === 'submitting' ? 'Sending…' : 'Send Message'}
        </button>
        <p className="text-xs text-[var(--ink-muted)]">
          Direct email:{' '}
          <a
            href={`mailto:${recipientEmail}`}
            className="font-medium text-[var(--blue-accent)] underline underline-offset-2"
          >
            {recipientEmail}
          </a>
        </p>
      </div>
    </form>
  );
}
