import { getStoredConsent } from "@/lib/consent";

const STORAGE_KEY = "am_marketing_attribution_v1";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 jours (durée proportionnée Loi 09-08)

export type AttributionSourceLabel =
  | "Google Ads"
  | "Meta Ads"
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
  landing_url: string;
  referrer: string;
  captured_at: string;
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
  landing_url: string;
  referrer: string;
  first_touch: TouchSnapshot | null;
  last_touch: TouchSnapshot | null;
  consent_granted: boolean;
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

export function classifyAttributionSource(touch: Partial<TouchSnapshot>): AttributionSourceLabel {
  const gclid = (touch.gclid || "").trim();
  const gbraid = (touch.gbraid || "").trim();
  const wbraid = (touch.wbraid || "").trim();
  const fbclid = (touch.fbclid || "").trim();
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
    touch.source_label === "Google naturel" ||
    touch.source_label === "Autre"
  );
}

function isPaidSource(touch: TouchSnapshot | null): boolean {
  if (!touch) return false;
  return touch.source_label === "Google Ads" || touch.source_label === "Meta Ads";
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
  const consent = getStoredConsent();
  if (consent === "rejected") {
    purgeAttributionStorage();
    return null;
  }

  const storages: Storage[] = [];
  if (consent === "accepted") {
    storages.push(window.localStorage, window.sessionStorage);
  } else {
    storages.push(window.sessionStorage);
  }

  for (const store of storages) {
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as StoredAttributionState;
      if (parsed && typeof parsed.updated_at === "number" && Date.now() - parsed.updated_at <= TTL_MS) {
        memoryState = parsed;
        return parsed;
      }
      store.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return memoryState;
}

function writeStoredState(next: StoredAttributionState): void {
  memoryState = next;
  if (typeof window === "undefined") return;
  const consent = getStoredConsent();
  if (consent === "rejected") {
    purgeAttributionStorage();
    return;
  }
  const serialized = JSON.stringify(next);
  try {
    if (consent === "accepted") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      // Avant choix explicite : stockage temporaire de session uniquement, purgé immédiatement en cas de refus
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // ignore
  }
}

function extractTouchFromCurrentWindow(): TouchSnapshot | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const rawRef = document.referrer || "";
  const externalReferrer = rawRef && !isOwnHost(rawRef) ? rawRef.slice(0, 500) : "";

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
    landing_url: `${window.location.pathname}${window.location.search}`.slice(0, 500),
    referrer: externalReferrer,
    captured_at: new Date().toISOString(),
  };

  partial.source_label = classifyAttributionSource(partial);
  return partial;
}

/**
 * Capture et met à jour la provenance sur chaque arrivée ou navigation SPA.
 * Règle tracking.md : une navigation interne ou visite directe n'écrase JAMAIS une source
 * publicitaire ou identifiable déjà connue.
 */
export function captureCurrentAttribution(): StoredAttributionState | null {
  if (typeof window === "undefined") return null;
  const consent = getStoredConsent();
  if (consent === "rejected") {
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
  let nextLast = existing.last_touch || current;

  if (hasCurrentSignal) {
    // Si la 1re source enregistrée était uniquement Direct/Inconnue et qu'une vraie source arrive dans la même session
    if (!isPaidOrExternalIdentifiable(nextFirst) && isPaidOrExternalIdentifiable(current)) {
      nextFirst = current;
    }
    // Met à jour la dernière source identifiable (une nouvelle campagne remplace l'ancienne)
    nextLast = current;
  } else {
    // Navigation interne ou accès direct : ne JAMAIS écraser une source pub / organique existante
    if (!isPaidSource(nextLast) && !isPaidOrExternalIdentifiable(nextLast)) {
      nextLast = current;
    }
  }

  const nextState: StoredAttributionState = {
    first_touch: nextFirst,
    last_touch: nextLast,
    updated_at: Date.now(),
  };
  writeStoredState(nextState);
  return nextState;
}

/**
 * Retourne le payload de provenance marketing à joindre à toute réservation ou prise de contact.
 * Respecte strictement le refus de consentement (Loi 09-08).
 */
export function getAttributionPayload(): MarketingAttributionPayload {
  const consent = typeof window !== "undefined" ? getStoredConsent() : null;
  if (consent === "rejected") {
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
      landing_url: "",
      referrer: "",
      first_touch: null,
      last_touch: null,
      consent_granted: false,
    };
  }

  const state = readStoredState() || captureCurrentAttribution();
  const active = state?.last_touch || state?.first_touch || null;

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
      landing_url: "",
      referrer: "",
      first_touch: null,
      last_touch: null,
      consent_granted: consent === "accepted",
    };
  }

  return {
    source_label: active.source_label,
    campaign: active.utm_campaign || active.gclid || active.fbclid || "",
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
    landing_url: active.landing_url || "",
    referrer: active.referrer || "",
    first_touch: state?.first_touch || null,
    last_touch: state?.last_touch || null,
    consent_granted: consent === "accepted",
  };
}
