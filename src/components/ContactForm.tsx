import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

interface ContactFormProps {
  turnstileSiteKey?: string;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
          appearance?: 'always' | 'execute' | 'interaction-only';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm({ turnstileSiteKey = '' }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [invalidField, setInvalidField] = useState<'name' | 'email' | 'subject' | 'message' | 'consent' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const inFlightRef = useRef(false);
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return;

    const mountWidget = () => {
      if (!turnstileRef.current || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'auto',
        size: 'compact',
        appearance: 'interaction-only',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
      return;
    }

    const handleLoadError = () => {
      setStatus('error');
      setFeedback(
        'Cloudflare verification could not load. Please disable strict script blockers for this page or reach out via LinkedIn.',
      );
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]',
    );
    if (existingScript) {
      existingScript.addEventListener('load', mountWidget, { once: true });
      existingScript.addEventListener('error', handleLoadError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.addEventListener('load', mountWidget, { once: true });
    script.addEventListener('error', handleLoadError, { once: true });
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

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
    if (!consentAccepted) {
      setStatus('error');
      setInvalidField('consent');
      setFeedback('Please confirm consent to process your inquiry.');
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

    const effectiveToken = turnstileToken.trim() || (turnstileSiteKey ? '' : 'direct-api-token');
    if (turnstileSiteKey && !effectiveToken) {
      setStatus('error');
      setFeedback('Please complete the Cloudflare verification check before sending.');
      return;
    }

    inFlightRef.current = true;
    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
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
          turnstileToken: effectiveToken,
          consentAccepted,
          honeypot,
        }),
      });

      let result: { ok?: boolean; message?: string; error?: string } = {};
      try {
        result = (await response.json()) as { ok?: boolean; message?: string; error?: string };
      } catch {
        result = {};
      }

      if (!response.ok || !result.ok) {
        setStatus('error');
        setFeedback(result.error || 'Unable to send message right now. Please try again shortly.');
        return;
      }

      setStatus('success');
      setFeedback(result.message || 'Your message has been sent. Thank you for reaching out.');
      trackEvent('contact_submit', { form: 'portfolio_contact' });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setConsentAccepted(false);
      setTurnstileToken('');
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    } catch {
      setStatus('error');
      setFeedback('Network error while contacting the server. Please try again.');
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <form
      action="/api/contact"
      method="POST"
      onSubmit={handleSubmit}
      noValidate
      data-hydrated={hydrated ? 'true' : undefined}
      className="metallic-gold-glow space-y-5 rounded-[var(--radius-lg)] border border-[var(--gold)] bg-[var(--bg-surface-elevated)] p-6 shadow-[var(--shadow-sm)] sm:p-8"
      aria-label="Contact Ronald Rex C H"
    >
      {/* Hidden honeypot field for automated bot deterrence */}
      <div hidden aria-hidden="true">
        <label htmlFor="contact-honey">Leave this field empty</label>
        <input
          id="contact-honey"
          name="honeypot"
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
            Name <span className="text-[var(--blue-accent)]">*</span>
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
            className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[#0F1B33] placeholder:text-[#5B6478]"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
            Email <span className="text-[var(--blue-accent)]">*</span>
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
            className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[#0F1B33] placeholder:text-[#5B6478]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
          Subject <span className="text-[var(--blue-accent)]">*</span>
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
          className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[#0F1B33] placeholder:text-[#5B6478]"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
          Message <span className="text-[var(--blue-accent)]">*</span>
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
          className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[#0F1B33] placeholder:text-[#5B6478]"
        />
      </div>

      {turnstileSiteKey && (
        <div ref={turnstileRef} className="min-h-[65px]" aria-label="Cloudflare security verification" />
      )}

      <div className="space-y-2 rounded-lg border border-[var(--silver)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
        <label htmlFor="contact-consent" className="flex items-start gap-2.5">
          <input
            id="contact-consent"
            name="consentAccepted"
            type="checkbox"
            required
            aria-invalid={invalidField === 'consent' ? 'true' : undefined}
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--blue-accent)]"
          />
          <span>
            I consent to my name, email address, and message being sent to Ronald Rex C H solely to
            respond to this inquiry, in accordance with the{' '}
            <a href="/privacy/" className="font-semibold text-[var(--blue-accent)] underline">
              Privacy Policy
            </a>
            . <span className="text-[var(--blue-accent)]">*</span>
          </span>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--silver)]/60 pt-2 text-[11px] text-[var(--ink-muted)]">
          <span>No persistent database is used; messages are delivered via Resend email.</span>
          <button
            type="button"
            onClick={() => {
              setSubject('[Data Deletion Request]');
              if (!message.trim()) {
                setMessage(
                  'Please delete any prior contact form correspondence associated with my email address.',
                );
              }
            }}
            className="font-semibold text-[var(--blue-accent)] underline"
          >
            Request Data Deletion
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={status === 'error' ? 'alert' : 'status'}
          aria-live={status === 'error' ? 'assertive' : 'polite'}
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

      <div className="pt-1">
        <motion.button
          type="submit"
          disabled={status === 'submitting'}
          aria-busy={status === 'submitting' ? 'true' : undefined}
          whileHover={{ y: -1.5, scale: 1.01 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          data-btn-variant="aurora"
          className="btn-anim-aurora inline-flex items-center gap-2 rounded-lg border border-[var(--gold)]/60 bg-[var(--navy-surface)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--glow-gold)] hover:bg-[var(--blue-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {status === 'submitting' ? 'Sending…' : 'Send Message'}
        </motion.button>
      </div>
    </form>
  );
}
