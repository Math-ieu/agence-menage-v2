export type ConsentStatus = "accepted" | "rejected" | null;

export const CONSENT_STORAGE_KEY = "am_cookie_consent_v1";
export const CONSENT_UPDATED_EVENT = "am:consent-updated";
export const OPEN_COOKIE_SETTINGS_EVENT = "am:open-cookie-settings";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getStoredConsent(): ConsentStatus {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === "accepted" || value === "rejected") {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function updateGoogleConsentMode(granted: boolean): void {
  if (typeof window === "undefined") return;
  const state = granted ? "granted" : "denied";
  const payload = {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  };
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", payload);
  } else {
    window.dataLayer.push(["consent", "update", payload]);
  }
}

export function setStoredConsent(value: "accepted" | "rejected"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    // Ignore storage quota / private mode errors
  }
  updateGoogleConsentMode(value === "accepted");
  window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: value }));
}

export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}
