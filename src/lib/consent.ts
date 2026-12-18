export type ConsentStatus = "accepted" | "rejected" | "custom" | null;

export interface ConsentChoiceInput {
  analytics: boolean;
  advertising: boolean;
}

export interface ConsentPreferences extends ConsentChoiceInput {
  version: string;
  necessary: true;
  updatedAt: number;
  expiresAt: number;
  reference: string;
}

export const CONSENT_STORAGE_KEY = "am_cookie_consent_v2";
const LEGACY_CONSENT_STORAGE_KEY = "am_cookie_consent_v1";
export const CONSENT_POLICY_VERSION = "2026-12-rc3-v1";
// Loi 09-08 / délibération CNDP D-939-2025 : conservation du choix bornée à 6 mois max (180 jours)
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export const CONSENT_UPDATED_EVENT = "am:consent-updated";
export const OPEN_COOKIE_SETTINGS_EVENT = "am:open-cookie-settings";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    oaiq?: (...args: unknown[]) => void;
    __amConsentDefaultInit?: boolean;
  }
}

export function ensureGoogleConsentDefault(): void {
  if (typeof window === "undefined" || window.__amConsentDefaultInit) return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
  window.__amConsentDefaultInit = true;
}

function notifyServerConsentRevocation(previousReference: string): void {
  if (typeof window === "undefined" || !previousReference || !previousReference.startsWith("cndp_")) {
    return;
  }
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
  try {
    void fetch(`${apiUrl}/api/public/consent/revoke/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent_reference: previousReference }),
      keepalive: true,
    }).catch(() => {
      // Silencieux en cas de perte réseau ; le retrait local reste immédiat
    });
  } catch {
    // Ignore
  }
}

function generateConsentReference(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `cndp_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `cndp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function expireCookie(name: string): void {
  if (typeof document === "undefined") return;
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const domains = [""];
  if (host && host.includes(".")) {
    domains.push(`; domain=${host}`);
    const parts = host.split(".");
    if (parts.length >= 2) {
      domains.push(`; domain=.${parts.slice(-2).join(".")}`);
    }
  }
  for (const domainAttr of domains) {
    document.cookie = `${name}=; Max-Age=0; path=/${domainAttr}; SameSite=Lax`;
  }
}

export function purgeNonEssentialCookies(prefs: ConsentChoiceInput): void {
  if (typeof document === "undefined") return;
  const currentNames = document.cookie
    .split(";")
    .map((entry) => entry.trim().split("=")[0])
    .filter(Boolean);

  if (!prefs.analytics) {
    const analyticsFixed = ["_ga", "_gid", "_gat"];
    for (const name of analyticsFixed) expireCookie(name);
    for (const name of currentNames) {
      if (name.startsWith("_ga_") || name.startsWith("_gat_")) {
        expireCookie(name);
      }
    }
  }

  if (!prefs.advertising) {
    const adFixed = ["_gcl_au", "_gcl_aw", "_gcl_dc", "_gcl_gb", "_fbp", "_fbc", "__obref"];
    for (const name of adFixed) expireCookie(name);
    for (const name of currentNames) {
      if (name.startsWith("_gcl_") || name.startsWith("_fb")) {
        expireCookie(name);
      }
    }
  }
}

export function getConsentPreferences(): ConsentPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    // Nettoyer l'ancien format binaire sans date d'expiration (migration CNDP v2)
    if (window.localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
    }

    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (
      !parsed ||
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.advertising !== "boolean" ||
      typeof parsed.expiresAt !== "number" ||
      typeof parsed.updatedAt !== "number"
    ) {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    if (Date.now() > parsed.expiresAt) {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    return {
      version: typeof parsed.version === "string" ? parsed.version : CONSENT_POLICY_VERSION,
      necessary: true,
      analytics: parsed.analytics,
      advertising: parsed.advertising,
      updatedAt: parsed.updatedAt,
      expiresAt: parsed.expiresAt,
      reference: typeof parsed.reference === "string" && parsed.reference ? parsed.reference : generateConsentReference(),
    };
  } catch {
    return null;
  }
}

export function getStoredConsent(): ConsentStatus {
  const prefs = getConsentPreferences();
  if (!prefs) return null;
  if (prefs.analytics && prefs.advertising) return "accepted";
  if (!prefs.analytics && !prefs.advertising) return "rejected";
  return "custom";
}

export function hasAnalyticsConsent(): boolean {
  return Boolean(getConsentPreferences()?.analytics);
}

export function hasAdvertisingConsent(): boolean {
  return Boolean(getConsentPreferences()?.advertising);
}

export function hasAnyOptionalConsent(): boolean {
  const prefs = getConsentPreferences();
  return Boolean(prefs && (prefs.analytics || prefs.advertising));
}

export function getConsentReference(): string | null {
  return getConsentPreferences()?.reference ?? null;
}

export function updateGoogleConsentMode(input: boolean | ConsentChoiceInput): void {
  if (typeof window === "undefined") return;
  ensureGoogleConsentDefault();
  const prefs: ConsentChoiceInput =
    typeof input === "boolean" ? { analytics: input, advertising: input } : input;

  const adState = prefs.advertising ? "granted" : "denied";
  const analyticsState = prefs.analytics ? "granted" : "denied";

  const payload = {
    ad_storage: adState,
    ad_user_data: adState,
    ad_personalization: adState,
    analytics_storage: analyticsState,
  };

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag("consent", "update", payload);

  // GTM-04 / GTM-05 : signal explicite avec environment pour initialiser les balises de base (ONCE_PER_LOAD) lors d'une acceptation tardive sans rechargement
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const env = host === "agencemenage.ma" || host === "www.agencemenage.ma" ? "production" : "preprod";
  window.dataLayer.push({
    event: "am_consent_updated",
    environment: env,
    consent_analytics: Boolean(prefs.analytics),
    consent_advertising: Boolean(prefs.advertising),
  });

  // Révocation / mise à jour explicite des SDK tiers s'ils sont déjà chargés
  if (typeof window.oaiq === "function") {
    try {
      window.oaiq("consent", Boolean(prefs.advertising));
    } catch {
      // ignore
    }
  }
  if (typeof window.fbq === "function") {
    try {
      window.fbq("consent", prefs.advertising ? "grant" : "revoke");
    } catch {
      // ignore
    }
  }
}

export function setConsentPreferences(input: ConsentChoiceInput): ConsentPreferences {
  const previous = typeof window !== "undefined" ? getConsentPreferences() : null;
  const now = Date.now();
  const prefs: ConsentPreferences = {
    version: CONSENT_POLICY_VERSION,
    necessary: true,
    analytics: Boolean(input.analytics),
    advertising: Boolean(input.advertising),
    updatedAt: now,
    expiresAt: now + CONSENT_MAX_AGE_MS,
    reference: generateConsentReference(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
      window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
    } catch {
      // Ignore storage quota / private mode errors
    }

    updateGoogleConsentMode(prefs);
    purgeNonEssentialCookies(prefs);

    // C05 : si le consentement publicitaire est retiré, révoquer côté serveur les livraisons Outbox en attente
    if (previous?.reference && previous.advertising && !prefs.advertising) {
      notifyServerConsentRevocation(previous.reference);
    }

    window.dispatchEvent(new CustomEvent<ConsentPreferences>(CONSENT_UPDATED_EVENT, { detail: prefs }));
  }

  return prefs;
}

export function setStoredConsent(value: "accepted" | "rejected"): void {
  setConsentPreferences({
    analytics: value === "accepted",
    advertising: value === "accepted",
  });
}

export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}
