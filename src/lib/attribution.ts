import { getConsentPreferences, getConsentReference, hasAdvertisingConsent } from "@/lib/consent";

const STORAGE_KEY = "am_marketing_attribution_v1";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 jours par touche (A3_Attribution / TR-12)

const ALLOWED_LANDING_QUERY_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "oppref",
  "mode",
  "ville",
  "profil",
]);

export type AttributionSourceLabel =
  | "Google Ads"
  | "Meta Ads"
  | "ChatGPT Ads"
  | "Google naturel"
  | "Direct"
  | "Autre"
  | "Inconnue";

export interface TouchSnapshot {
  source_label: AttributionSourceLabel;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  gbraid: string;
  wbraid: string;
  fbclid: string;
  oppref: string;
  landing_url: string;
  landing_path: string;
  referrer: string;
  referrer_host: string;
  captured_at: string;
  expires_at: number;
}

export interface StoredAttributionState {
  first_touch: TouchSnapshot | null;
  last_touch: TouchSnapshot | null;
  updated_at: number;
}

export interface MarketingAttributionPayload {
  source_label: AttributionSourceLabel;
  campaign: string;
  medium: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  gbraid: string;
  wbraid: string;
  fbclid: string;
  fbc: string;
  fbp: string;
  oppref: string;
  obref: string;
  landing_url: string;
  landing_path: string;
  referrer: string;
  referrer_host: string;
  first_touch: TouchSnapshot | null;
  last_touch: TouchSnapshot | null;
  consent_granted: boolean;
  consent_reference: string | null;
}

const OWN_HOSTS = new Set([
  "agencemenage.ma",
  "www.agencemenage.ma",
  "testsiteweb.agencemenage.ma",
  "localhost",
  "127.0.0.1",
]);

let memoryState: StoredAttributionState | null = null;

function isOwnHost(urlStr: string): boolean {
  if (!urlStr) return false;
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();
    return OWN_HOSTS.has(host) || host.endsWith(".agencemenage.ma");
  } catch {
    return false;
  }
}

function extractReferrerHost(urlStr: string): string {
  if (!urlStr) return "";
  try {
    return new URL(urlStr).hostname.toLowerCase().slice(0, 150);
  } catch {
    return "";
  }
}

function sanitizeLandingUrl(): { landing_url: string; landing_path: string } {
  if (typeof window === "undefined") return { landing_url: "", landing_path: "" };
  const pathname = window.location.pathname || "/";
  const currentParams = new URLSearchParams(window.location.search);
  const safeParams = new URLSearchParams();
  currentParams.forEach((value, key) => {
    if (ALLOWED_LANDING_QUERY_PARAMS.has(key) && value.trim()) {
      safeParams.set(key, value.trim().slice(0, 150));
    }
  });
  const qs = safeParams.toString();
  const full = qs ? `${pathname}?${qs}` : pathname;
  return {
    landing_url: full.slice(0, 500),
    landing_path: pathname.slice(0, 255),
  };
}

function getCookieValue(name: string): string {
  if (typeof document === "undefined") return "";
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length)).trim();
      } catch {
        return trimmed.slice(prefix.length).trim();
      }
    }
  }
  return "";
}

function isTouchValid(touch: TouchSnapshot | null | undefined, now: number): touch is TouchSnapshot {
  if (!touch) return false;
  if (typeof touch.expires_at === "number") {
    return now <= touch.expires_at;
  }
  const parsedTs = Date.parse(touch.captured_at || "");
  if (!Number.isFinite(parsedTs)) return false;
  return now - parsedTs <= TTL_MS;
}

export function classifyAttributionSource(touch: Partial<TouchSnapshot>): AttributionSourceLabel {
  const gclid = (touch.gclid || "").trim();
  const gbraid = (touch.gbraid || "").trim();
  const wbraid = (touch.wbraid || "").trim();
  const fbclid = (touch.fbclid || "").trim();
  const oppref = (touch.oppref || "").trim();
  const src = (touch.utm_source || "").trim().toLowerCase();
  const med = (touch.utm_medium || "").trim().toLowerCase();
  const ref = (touch.referrer || "").trim().toLowerCase();

  // 1. Google Ads explicite
  if (
    gclid ||
    gbraid ||
    wbraid ||
    (src.includes("google") && ["cpc", "ppc", "paid", "paid_search", "ads", "adwords", "pmax", "display"].includes(med)) ||
    src === "google_ads" ||
    src === "googleads" ||
    src === "adwords"
  ) {
    return "Google Ads";
  }

  // 2. Meta Ads explicite (Facebook / Instagram)
  if (
    fbclid ||
    (["facebook", "fb", "instagram", "ig", "meta"].some((k) => src === k || src.includes(k)) &&
      ["cpc", "paid", "paid_social", "paidsocial", "ads", "social_paid", "cpm"].includes(med)) ||
    src === "meta_ads" ||
    src === "fb_ads" ||
    src === "ig_ads"
  ) {
    return "Meta Ads";
  }

  // 2b. ChatGPT / OpenAI Ads explicite (oppref ou utm_source chatgpt/openai)
  if (
    oppref ||
    (["chatgpt", "openai"].some((k) => src === k || src.includes(k)) &&
      ["cpc", "ppc", "paid", "ads", "cpm", "sponsored", "ai_ads", ""].includes(med)) ||
    src === "chatgpt_ads" ||
    src === "openai_ads"
  ) {
    return "ChatGPT Ads";
  }

  // 3. Google naturel (organic)
  if (
    (src === "google" && (med === "organic" || !med)) ||
    (!src && !med && /https?:\/\/([^/]*\.)?google\.[a-z.]+/i.test(ref))
  ) {
    return "Google naturel";
  }

  // 4. Autres campagnes / réseaux / référents externes identifiés
  if (src || med || (ref && !isOwnHost(ref))) {
    return "Autre";
  }

  // 5. Accès direct (page d'arrivée connue sans UTM ni référent externe)
  if ((touch.landing_url || "").trim()) {
    return "Direct";
  }

  return "Inconnue";
}

function isPaidOrExternalIdentifiable(touch: TouchSnapshot): boolean {
  return (
    touch.source_label === "Google Ads" ||
    touch.source_label === "Meta Ads" ||
    touch.source_label === "ChatGPT Ads" ||
    touch.source_label === "Google naturel" ||
    touch.source_label === "Autre"
  );
}

function isPaidSource(touch: TouchSnapshot | null): boolean {
  if (!touch) return false;
  return (
    touch.source_label === "Google Ads" ||
    touch.source_label === "Meta Ads" ||
    touch.source_label === "ChatGPT Ads" ||
    Boolean(touch.oppref)
  );
}

export function purgeAttributionStorage(): void {
  memoryState = null;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function readStoredState(): StoredAttributionState | null {
  if (typeof window === "undefined") return memoryState;
  const prefs = getConsentPreferences();
  if (!prefs || !prefs.advertising) {
    purgeAttributionStorage();
    return null;
  }

  const now = Date.now();
  const storages: Storage[] = [window.localStorage, window.sessionStorage];

  for (const store of storages) {
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as StoredAttributionState;
      if (!parsed) {
        store.removeItem(STORAGE_KEY);
        continue;
      }

      const validFirst = isTouchValid(parsed.first_touch, now) ? parsed.first_touch : null;
      const validLast = isTouchValid(parsed.last_touch, now) ? parsed.last_touch : null;

      if (!validFirst && !validLast) {
        store.removeItem(STORAGE_KEY);
        memoryState = null;
        return null;
      }

      const cleanedState: StoredAttributionState = {
        first_touch: validFirst || validLast,
        last_touch: validLast,
        updated_at: parsed.updated_at || now,
      };
      memoryState = cleanedState;
      return cleanedState;
    } catch {
      // ignore
    }
  }
  return memoryState;
}

function writeStoredState(next: StoredAttributionState): void {
  memoryState = next;
  if (typeof window === "undefined") return;
  const prefs = getConsentPreferences();
  if (!prefs || !prefs.advertising) {
    purgeAttributionStorage();
    return;
  }
  const serialized = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function extractTouchFromCurrentWindow(): TouchSnapshot | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const rawRef = document.referrer || "";
  const externalReferrer = rawRef && !isOwnHost(rawRef) ? rawRef.slice(0, 500) : "";
  const { landing_url, landing_path } = sanitizeLandingUrl();
  const now = Date.now();

  const partial: TouchSnapshot = {
    source_label: "Inconnue",
    utm_source: (params.get("utm_source") || "").trim().slice(0, 150),
    utm_medium: (params.get("utm_medium") || "").trim().slice(0, 150),
    utm_campaign: (params.get("utm_campaign") || "").trim().slice(0, 150),
    utm_content: (params.get("utm_content") || "").trim().slice(0, 150),
    utm_term: (params.get("utm_term") || "").trim().slice(0, 150),
    gclid: (params.get("gclid") || "").trim().slice(0, 255),
    gbraid: (params.get("gbraid") || "").trim().slice(0, 255),
    wbraid: (params.get("wbraid") || "").trim().slice(0, 255),
    fbclid: (params.get("fbclid") || "").trim().slice(0, 255),
    oppref: (params.get("oppref") || "").trim().slice(0, 255),
    landing_url,
    landing_path,
    referrer: externalReferrer,
    referrer_host: extractReferrerHost(externalReferrer),
    captured_at: new Date(now).toISOString(),
    expires_at: now + TTL_MS,
  };

  partial.source_label = classifyAttributionSource(partial);
  return partial;
}

/**
 * Capture et met à jour la provenance sur chaque arrivée ou navigation SPA.
 * Règles TR-12 / A3 :
 * - Une navigation interne ou visite directe n'écrase JAMAIS une touche identifiable valide
 *   et ne prolonge JAMAIS son TTL de 30 jours.
 * - Chaque touche expire selon sa propre date d'acquisition (expires_at).
 */
export function captureCurrentAttribution(): StoredAttributionState | null {
  if (typeof window === "undefined") return null;
  if (!hasAdvertisingConsent()) {
    purgeAttributionStorage();
    return null;
  }

  const existing = readStoredState();
  const current = extractTouchFromCurrentWindow();
  if (!current) return existing;

  const hasCurrentSignal = isPaidOrExternalIdentifiable(current);

  if (!existing || (!existing.first_touch && !existing.last_touch)) {
    const initial: StoredAttributionState = {
      first_touch: current,
      last_touch: current,
      updated_at: Date.now(),
    };
    writeStoredState(initial);
    return initial;
  }

  let nextFirst = existing.first_touch || current;
  let nextLast = existing.last_touch;
  let changed = false;

  if (hasCurrentSignal) {
    if (!isPaidOrExternalIdentifiable(nextFirst)) {
      nextFirst = current;
    }
    nextLast = current;
    changed = true;
  } else if (!nextLast || (!isPaidSource(nextLast) && !isPaidOrExternalIdentifiable(nextLast))) {
    // Aucun signal identifiable actif (ex. ancienne touche expirée ou uniquement Direct) :
    // on ne renouvelle pas first_touch si déjà identifiable, on enregistre seulement Direct courant.
    nextLast = current;
    changed = true;
  }

  if (!changed) {
    return existing;
  }

  const nextState: StoredAttributionState = {
    first_touch: nextFirst,
    last_touch: nextLast,
    updated_at: Date.now(),
  };
  writeStoredState(nextState);
  return nextState;
}

function resolvePlatformIds(active: TouchSnapshot | null): { fbc: string; fbp: string; obref: string } {
  if (typeof document === "undefined" || !hasAdvertisingConsent()) {
    return { fbc: "", fbp: "", obref: "" };
  }

  const cookieFbc = getCookieValue("_fbc").slice(0, 255);
  let fbc = cookieFbc;
  if (!fbc && active?.fbclid) {
    const parsedTs = Date.parse(active.captured_at || "");
    const tsMs = Number.isFinite(parsedTs) ? parsedTs : Date.now();
    fbc = `fb.1.${tsMs}.${active.fbclid}`.slice(0, 255);
  }

  const fbp = getCookieValue("_fbp").slice(0, 255);
  // Activé par défaut (accord juridique validé) ; peut être coupé d'urgence via NEXT_PUBLIC_ALLOW_OBREF="false"
  const allowObref = process.env.NEXT_PUBLIC_ALLOW_OBREF !== "false";
  const obref = allowObref ? getCookieValue("__obref").slice(0, 255) : "";

  return { fbc, fbp, obref };
}

/**
 * Retourne le payload de provenance marketing à joindre à toute réservation ou prise de contact.
 * Respecte strictement le refus/retrait de consentement publicitaire (Loi 09-08).
 */
export function getAttributionPayload(): MarketingAttributionPayload {
  const adAllowed = typeof window !== "undefined" ? hasAdvertisingConsent() : false;
  const consentRef = typeof window !== "undefined" ? getConsentReference() : null;

  if (!adAllowed) {
    purgeAttributionStorage();
    return {
      source_label: "Inconnue",
      campaign: "",
      medium: "",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      utm_content: "",
      utm_term: "",
      gclid: "",
      gbraid: "",
      wbraid: "",
      fbclid: "",
      fbc: "",
      fbp: "",
      oppref: "",
      obref: "",
      landing_url: "",
      landing_path: "",
      referrer: "",
      referrer_host: "",
      first_touch: null,
      last_touch: null,
      consent_granted: false,
      consent_reference: consentRef,
    };
  }

  const state = readStoredState() || captureCurrentAttribution();
  const active = state?.last_touch || state?.first_touch || null;
  const { fbc, fbp, obref } = resolvePlatformIds(active);

  if (!active) {
    return {
      source_label: "Inconnue",
      campaign: "",
      medium: "",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      utm_content: "",
      utm_term: "",
      gclid: "",
      gbraid: "",
      wbraid: "",
      fbclid: "",
      fbc,
      fbp,
      oppref: "",
      obref,
      landing_url: "",
      landing_path: "",
      referrer: "",
      referrer_host: "",
      first_touch: null,
      last_touch: null,
      consent_granted: true,
      consent_reference: consentRef,
    };
  }

  return {
    source_label: active.source_label,
    campaign: active.utm_campaign || active.gclid || active.fbclid || active.oppref || "",
    medium: active.utm_medium || "",
    utm_source: active.utm_source || "",
    utm_medium: active.utm_medium || "",
    utm_campaign: active.utm_campaign || "",
    utm_content: active.utm_content || "",
    utm_term: active.utm_term || "",
    gclid: active.gclid || "",
    gbraid: active.gbraid || "",
    wbraid: active.wbraid || "",
    fbclid: active.fbclid || "",
    fbc,
    fbp,
    oppref: active.oppref || "",
    obref,
    landing_url: active.landing_url || "",
    landing_path: active.landing_path || "",
    referrer: active.referrer || "",
    referrer_host: active.referrer_host || "",
    first_touch: state?.first_touch || null,
    last_touch: state?.last_touch || null,
    consent_granted: true,
    consent_reference: consentRef,
  };
}
