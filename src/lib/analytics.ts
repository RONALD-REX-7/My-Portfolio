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
 * Dispatches non-PII portfolio conversion events to GA4 when configured.
 * Safely no-ops when PUBLIC_GA4_MEASUREMENT_ID is unset.
 */
export function trackEvent(
  eventName: PortfolioEventName,
  params: Record<string, string | number | boolean> = {},
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params);
  } catch {
    // Ignore analytics errors to avoid impacting user flows
  }
}
