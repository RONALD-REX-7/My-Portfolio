import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CONSENT_KEY,
  readConsentPreference,
  saveConsentPreference,
} from '../../src/components/ConsentManager';
import { trackEvent } from '../../src/lib/analytics';

describe('Portfolio consent preference storage', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults to null (no consent), persists opt-in/opt-out, and allows withdrawal', () => {
    expect(readConsentPreference()).toBeNull();

    const accepted = saveConsentPreference(true);
    expect(accepted.analytics).toBe(true);
    expect(readConsentPreference()?.analytics).toBe(true);

    const withdrawn = saveConsentPreference(false);
    expect(withdrawn.analytics).toBe(false);
    expect(readConsentPreference()?.analytics).toBe(false);

    store.set(CONSENT_KEY, '{invalid-json');
    expect(readConsentPreference()).toBeNull();
  });

  it('blocks trackEvent before consent and stops firing after consent withdrawal', () => {
    const gtagSpy = vi.fn();
    vi.stubGlobal('window', {
      gtag: gtagSpy,
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });

    // No consent yet -> must not fire
    trackEvent('project_open', { project_path: '/projects/lumaguard' });
    expect(gtagSpy).not.toHaveBeenCalled();

    // Opt-in -> fires
    saveConsentPreference(true);
    trackEvent('project_open', { project_path: '/projects/lumaguard' });
    expect(gtagSpy).toHaveBeenCalledTimes(1);

    // Withdraw consent -> immediately stops firing even when gtag remains on window
    saveConsentPreference(false);
    trackEvent('contact_submit', { form: 'portfolio_contact' });
    expect(gtagSpy).toHaveBeenCalledTimes(1);
  });
});
