/**
 * Cookie consent (BUILD-PROMPT §11): Necessary (always on), Analytics, Marketing.
 * The choice is stored in a first-party cookie for 12 months. GTM / Consent
 * Mode v2 wiring listens to the `tiltava:consent` event (Phase 7).
 */
export const CONSENT_COOKIE = 'tiltava_consent';
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
export const CONSENT_EVENT = 'tiltava:consent';

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
}

export interface StoredConsent extends ConsentChoice {
  timestamp: number;
}

export function serializeConsent(choice: ConsentChoice, now = Date.now()): string {
  return JSON.stringify({ v: CONSENT_VERSION, a: choice.analytics, m: choice.marketing, t: now });
}

export function parseConsent(raw: string | null | undefined): StoredConsent | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { v?: unknown; a?: unknown; m?: unknown; t?: unknown };
    if (v.v !== CONSENT_VERSION) return null;
    return { analytics: v.a === true, marketing: v.m === true, timestamp: Number(v.t) || 0 };
  } catch {
    return null;
  }
}

export function readConsentCookie(cookieHeader: string): string | null {
  const prefix = `${CONSENT_COOKIE}=`;
  const entry = cookieHeader.split(/;\s*/).find((c) => c.startsWith(prefix));
  if (!entry) return null;
  try {
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return null;
  }
}

/* ── Client store (for useSyncExternalStore) ────────────────────────────── */

const listeners = new Set<() => void>();

export const consentStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** Raw cookie value; a string snapshot keeps React's comparison stable. */
  getSnapshot(): string {
    return readConsentCookie(document.cookie) ?? '';
  },
  /** On the server the choice is unknown: render nothing. */
  getServerSnapshot(): string | null {
    return null;
  },
  write(choice: ConsentChoice) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serializeConsent(choice))}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
    listeners.forEach((l) => l());
    window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
  },
};
