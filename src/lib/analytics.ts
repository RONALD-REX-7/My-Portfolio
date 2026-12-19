import { readConsentPreference } from '../components/ConsentManager';

export type PortfolioEventName =
  | 'resume_view'
  | 'cv_download'
  | 'resume_download'
  | 'certificate_inspect'
  | 'project_open'
  | 'contact_submit';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Dispatches non-PII portfolio conversion events to GA4 ONLY when configured
 * AND the visitor has explicitly opted into analytics consent.
 */
export function trackEvent(
  eventName: PortfolioEventName,
  params: Record<string, string | number | boolean> = {},
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  if (readConsentPreference()?.analytics !== true) return;
  try {
    window.gtag('event', eventName, params);
  } catch {
    // Ignore analytics errors to avoid impacting user flows
  }
}
