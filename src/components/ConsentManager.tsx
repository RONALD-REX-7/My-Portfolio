import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export const CONSENT_KEY = 'rr_consent_v1';

export interface ConsentState {
  analytics: boolean;
  updatedAt: number;
}

export function readConsentPreference(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveConsentPreference(analytics: boolean): ConsentState {
  const next: ConsentState = { analytics, updatedAt: Date.now() };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore client quota errors
    }
  }
  return next;
}

interface ConsentManagerProps {
  ga4MeasurementId?: string;
}

export function ConsentManager({ ga4MeasurementId = '' }: ConsentManagerProps) {
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);

  useEffect(() => {
    const existing = readConsentPreference();
    setConsent(existing);
    setAnalyticsDraft(existing?.analytics ?? false);
    setLoaded(true);

    const openHandler = () => {
      const current = readConsentPreference();
      setAnalyticsDraft(current?.analytics ?? false);
      setModalOpen(true);
    };

    const clickHandler = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('[data-open-consent]')) {
        e.preventDefault();
        openHandler();
      }
    };

    window.addEventListener('rr:open-consent', openHandler);
    document.addEventListener('click', clickHandler);
    return () => {
      window.removeEventListener('rr:open-consent', openHandler);
      document.removeEventListener('click', clickHandler);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Consent-gated GA4 loader: never injects gtag.js unless analytics === true
  useEffect(() => {
    if (!ga4MeasurementId) return;
    const win = window as unknown as Record<string, unknown>;
    if (!consent?.analytics) {
      win[`ga-disable-${ga4MeasurementId}`] = true;
      return;
    }

    win[`ga-disable-${ga4MeasurementId}`] = false;
    const existingScript = document.querySelector(
      `script[src^="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}"]`,
    );
    if (existingScript) return;

    const dataLayer = (win.dataLayer as unknown[]) ?? [];
    win.dataLayer = dataLayer;
    function gtag(...args: unknown[]) {
      dataLayer.push(args);
    }
    win.gtag = gtag;
    gtag('js', new Date());
    gtag('config', ga4MeasurementId, {
      anonymize_ip: true,
      allow_google_signals: false,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
    document.head.appendChild(script);
  }, [consent, ga4MeasurementId]);

  const applyChoice = (analytics: boolean) => {
    const saved = saveConsentPreference(analytics);
    setConsent(saved);
    setAnalyticsDraft(analytics);
    setModalOpen(false);
  };

  if (!loaded) return null;

  const showBanner = Boolean(ga4MeasurementId) && consent === null && !modalOpen;

  return (
    <>
      {showBanner && (
        <div
          role="region"
          aria-label="Privacy and analytics consent"
          className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-xl rounded-[var(--radius-lg)] border border-[var(--gold)] bg-[var(--bg-surface-elevated)] p-4 shadow-[var(--shadow-lg)] sm:left-auto sm:p-5"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--blue-accent)]" aria-hidden="true" />
            <div className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <p className="font-semibold text-[var(--ink-primary)]">
                Privacy &amp; Optional Analytics
              </p>
              <p>
                This portfolio uses strictly necessary site preferences (theme and consent choice).
                Optional Google Analytics 4 is disabled unless you choose to accept it.{' '}
                <a href="/cookie-notice/" className="font-semibold text-[var(--blue-accent)] underline">
                  Cookie &amp; Analytics Policy
                </a>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => applyChoice(true)}
                  className="rounded-[var(--radius-sm)] bg-[var(--navy-surface)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--blue-accent-hover)]"
                >
                  Accept Analytics
                </button>
                <button
                  type="button"
                  onClick={() => applyChoice(false)}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--blue-accent)]"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs font-semibold text-[var(--blue-accent)] underline"
                >
                  Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-modal-title"
            className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--gold)] bg-[var(--bg-surface-elevated)] p-6 shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--silver)] pb-3">
              <h2 id="consent-modal-title" className="font-editorial text-xl font-bold text-[var(--ink-primary)]">
                Privacy &amp; Analytics Preferences
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close preferences dialog"
                className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <div className="rounded-lg border border-[var(--silver)] bg-[var(--bg-surface)] p-3">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Strictly Necessary Preferences (Always Active)
                </p>
                <p className="mt-1">
                  Saves your light/dark theme selection and your consent choice locally on your device.
                </p>
              </div>

              <label className="flex items-start gap-2.5 rounded-lg border border-[var(--silver)] bg-[var(--bg-surface)] p-3">
                <input
                  type="checkbox"
                  checked={analyticsDraft}
                  onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  disabled={!ga4MeasurementId}
                  className="mt-0.5 h-4 w-4 accent-[var(--blue-accent)]"
                />
                <span>
                  <strong className="block text-[var(--ink-primary)]">
                    Optional Analytics (Google Analytics 4)
                  </strong>
                  <span className="mt-0.5 block">
                    {ga4MeasurementId
                      ? 'Measures aggregate portfolio visits and document clicks. Off by default.'
                      : 'Not configured on this deployment.'}
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => applyChoice(false)}
                className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => applyChoice(analyticsDraft)}
                className="rounded-[var(--radius-sm)] bg-[var(--navy-surface)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--blue-accent-hover)]"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
