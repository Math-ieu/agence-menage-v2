import { hasAnyOptionalConsent } from "@/lib/consent";

const SENT_LEADS_KEY = "am_sent_lead_events_v1";
// TR06 : garde mémoire + sessionStorage stricte sur event_id pour empêcher tout double push navigateur
const sentLeadEventIdsInMemory = new Set<string>();

export function __resetLeadDedupForTests(): void {
  sentLeadEventIdsInMemory.clear();
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SENT_LEADS_KEY);
    } catch {
      // ignore
    }
  }
}

export type AmDataLayerEventName =
  | "page_view"
  | "service_view"
  | "begin_booking"
  | "formula_selected"
  | "whatsapp_click"
  | "phone_click"
  | "generate_lead";

export type AmServiceCode =
  | "menage_standard"
  | "abonnement"
  | "grand_menage"
  | "fin_chantier_b2c"
  | "airbnb_hote"
  | "airbnb_conciergerie"
  | "post_sinistre_b2c"
  | "menage_bureaux"
  | "gestion_rh"
  | "gestion_360"
  | "fin_chantier_b2b"
  | "post_sinistre_b2b"
  | "contact_commercial";

export const COMMERCIAL_SERVICE_CODES: readonly AmServiceCode[] = [
  "menage_standard",
  "abonnement",
  "grand_menage",
  "fin_chantier_b2c",
  "airbnb_hote",
  "airbnb_conciergerie",
  "post_sinistre_b2c",
  "menage_bureaux",
  "gestion_rh",
  "gestion_360",
  "fin_chantier_b2b",
  "post_sinistre_b2b",
  "contact_commercial",
] as const;

const COMMERCIAL_SERVICE_CODE_SET = new Set<string>(COMMERCIAL_SERVICE_CODES);

export function isCommercialServiceCode(raw?: string | null): raw is AmServiceCode {
  if (!raw) return false;
  return COMMERCIAL_SERVICE_CODE_SET.has(String(raw).trim().toLowerCase());
}

export type AmSegmentCode = "b2c" | "b2b";

export type AmLeadTypeCode =
  | "booking_request"
  | "quote_request"
  | "subscription_request"
  | "commercial_contact";

export interface AmDataLayerEventPayload {
  event: AmDataLayerEventName;
  schema_version: "1.0";
  event_id: string;
  request_id: string | null;
  service: AmServiceCode | null;
  segment: AmSegmentCode | null;
  city: string | null;
  formula: string | null;
  lead_type: AmLeadTypeCode | null;
  estimated_value: number | null;
  currency: "MAD" | null;
  location: string | null;
  cta_location: string | null;
  event_timestamp: string;
  environment: "test" | "production";
}

function generateOpaqueEventId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getRuntimeEnvironment(): "test" | "production" {
  if (typeof window === "undefined") return "test";
  const host = window.location.hostname.toLowerCase();
  if (host === "agencemenage.ma" || host === "www.agencemenage.ma") {
    return "production";
  }
  return "test";
}

export function sanitizeTrackingSlug(raw?: string | null, maxLen = 64): string | null {
  if (!raw) return null;
  const cleaned = String(raw)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, maxLen);
  return cleaned || null;
}

export function sanitizeOpaqueId(raw?: string | number | null, maxLen = 128): string | null {
  if (raw === null || raw === undefined) return null;
  const cleaned = String(raw)
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, maxLen);
  return cleaned || null;
}

export function normalizeSegmentCode(raw?: string | null): AmSegmentCode | null {
  if (!raw) return null;
  const val = String(raw).trim().toLowerCase();
  if (val === "b2c" || val === "particulier" || val === "part" || val === "private") {
    return "b2c";
  }
  if (val === "b2b" || val === "entreprise" || val === "pro" || val === "business") {
    return "b2b";
  }
  return null;
}

export function normalizeServiceCode(
  rawService?: string | null,
  rawSegment?: string | null,
  rawFormula?: string | null
): AmServiceCode | null {
  if (!rawService) return null;
  const norm = String(rawService)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  const seg = normalizeSegmentCode(rawSegment);
  const formula = sanitizeTrackingSlug(rawFormula);

  // G09 : exclure explicitement les flux non commerciaux (SAV, recrutement, réclamation)
  if (
    norm === "sav" ||
    norm === "recrutement" ||
    norm === "candidat" ||
    norm === "candidature" ||
    norm.includes("reclamation") ||
    norm.includes("suivi dossier") ||
    norm.includes("reporter une intervention") ||
    norm.includes("facturation") ||
    norm.includes("recrut") ||
    norm.includes("candidat") ||
    norm.includes("emploi")
  ) {
    return null;
  }

  if (norm === "abonnement" || norm.includes("abonnement")) {
    return "abonnement";
  }
  if (norm === "menage_standard" || norm.includes("menage standard")) {
    return formula === "abonnement" ? "abonnement" : "menage_standard";
  }
  if (norm === "grand_menage" || norm.includes("grand menage")) {
    return "grand_menage";
  }
  if (norm === "fin_chantier_b2b" || (norm.includes("fin de chantier") && seg === "b2b")) {
    return "fin_chantier_b2b";
  }
  if (norm === "fin_chantier_b2c" || norm.includes("fin de chantier") || norm.includes("fin-de-chantier")) {
    return seg === "b2b" ? "fin_chantier_b2b" : "fin_chantier_b2c";
  }
  if (norm === "airbnb_conciergerie" || (norm.includes("airbnb") && seg === "b2b")) {
    return "airbnb_conciergerie";
  }
  if (norm === "airbnb_hote" || norm.includes("airbnb")) {
    return seg === "b2b" ? "airbnb_conciergerie" : "airbnb_hote";
  }
  if (norm === "post_sinistre_b2b" || ((norm.includes("sinistre") || norm.includes("urgence")) && seg === "b2b")) {
    return "post_sinistre_b2b";
  }
  if (norm === "post_sinistre_b2c" || norm.includes("sinistre") || norm.includes("urgence")) {
    return seg === "b2b" ? "post_sinistre_b2b" : "post_sinistre_b2c";
  }
  if (norm === "menage_bureaux" || norm.includes("bureaux")) {
    return "menage_bureaux";
  }
  if (
    norm === "gestion_rh" ||
    norm.includes("gestion rh") ||
    norm.includes("personnel de menage dedie") ||
    norm.includes("personnel dedie")
  ) {
    return "gestion_rh";
  }
  if (
    norm === "gestion_360" ||
    norm.includes("360") ||
    norm.includes("nettoyage cle en main") ||
    norm.includes("cle en main")
  ) {
    return "gestion_360";
  }
  if (
    norm === "contact_commercial" ||
    norm.includes("contact") ||
    norm.includes("information") ||
    norm.includes("devis")
  ) {
    return "contact_commercial";
  }
  return null;
}

export function inferLeadType(
  service: AmServiceCode,
  formula: string | null,
  explicitLeadType?: string | null
): AmLeadTypeCode {
  if (
    explicitLeadType === "booking_request" ||
    explicitLeadType === "quote_request" ||
    explicitLeadType === "subscription_request" ||
    explicitLeadType === "commercial_contact"
  ) {
    return explicitLeadType;
  }
  if (service === "abonnement" || formula === "abonnement") {
    return "subscription_request";
  }
  if (
    service === "fin_chantier_b2c" ||
    service === "fin_chantier_b2b" ||
    service === "post_sinistre_b2c" ||
    service === "post_sinistre_b2b" ||
    service === "gestion_rh" ||
    service === "gestion_360"
  ) {
    return "quote_request";
  }
  if (service === "contact_commercial" || service === "airbnb_conciergerie") {
    return "commercial_contact";
  }
  return "booking_request";
}

export function resolveRouteServiceInfo(
  pathname: string,
  searchParams?: URLSearchParams | null
): { service: AmServiceCode; segment: AmSegmentCode; formula: string | null } | null {
  const path = (pathname || "/").replace(/\/+$/, "") || "/";
  if (path === "/services/particulier/menage-standard") {
    const isSub = searchParams?.get("mode") === "abonnement";
    return {
      service: isSub ? "abonnement" : "menage_standard",
      segment: "b2c",
      formula: isSub ? "abonnement" : "ponctuel",
    };
  }
  if (path === "/services/particulier/grand-menage") {
    return { service: "grand_menage", segment: "b2c", formula: "ponctuel" };
  }
  if (path === "/services/particulier/menage-fin-chantier") {
    return { service: "fin_chantier_b2c", segment: "b2c", formula: null };
  }
  if (path === "/services/particulier/menage-post-sinistre") {
    return { service: "post_sinistre_b2c", segment: "b2c", formula: null };
  }
  if (path === "/services/menage-airbnb") {
    return { service: "airbnb_hote", segment: "b2c", formula: null };
  }
  if (path === "/services/entreprise/menage-bureaux") {
    const isSub = searchParams?.get("mode") === "abonnement";
    return {
      service: "menage_bureaux",
      segment: "b2b",
      formula: isSub ? "abonnement" : null,
    };
  }
  if (path === "/services/entreprise/gestion-rh") {
    return { service: "gestion_rh", segment: "b2b", formula: null };
  }
  if (path === "/services/entreprise/gestion-360") {
    return { service: "gestion_360", segment: "b2b", formula: null };
  }
  if (path === "/services/entreprise/menage-fin-chantier") {
    return { service: "fin_chantier_b2b", segment: "b2b", formula: null };
  }
  if (path === "/services/entreprise/menage-post-sinistre") {
    return { service: "post_sinistre_b2b", segment: "b2b", formula: null };
  }
  return null;
}

/**
 * Fonction unique de publication DataLayer conforme au contrat interne AM 1.0 (F1_Datalayer.schema.json) :
 * - initialise window.dataLayer une fois sans écraser l'objet existant ;
 * - renseigne explicitement `null` pour tout champ non applicable afin d'éviter l'héritage GTM.
 */
export function publishAmDataLayerEvent(
  event: AmDataLayerEventName,
  partial: Partial<Omit<AmDataLayerEventPayload, "event" | "schema_version">> = {}
): AmDataLayerEventPayload | null {
  if (typeof window === "undefined") return null;

  const estimatedValue =
    typeof partial.estimated_value === "number" &&
    Number.isFinite(partial.estimated_value) &&
    partial.estimated_value >= 0
      ? Math.round(partial.estimated_value * 100) / 100
      : null;

  const location = partial.location ? sanitizeTrackingSlug(partial.location) : null;
  const ctaLocation = partial.cta_location
    ? sanitizeTrackingSlug(partial.cta_location)
    : location;

  const resolvedEventId = sanitizeOpaqueId(partial.event_id) || generateOpaqueEventId("evt");

  // TR06 : déduplication stricte au niveau du point d'émission DataLayer pour generate_lead
  // Empêche qu'un même event_id soit poussé deux fois (double clic, rejeu, re-render),
  // même si le filtre G09 seul ne déduplique pas deux passages successifs.
  if (event === "generate_lead") {
    if (hasAlreadyTrackedLead(`evt:${resolvedEventId}`)) {
      return null;
    }
    markLeadTracked(`evt:${resolvedEventId}`);
  }

  const payload: AmDataLayerEventPayload = {
    event,
    schema_version: "1.0",
    event_id: resolvedEventId,
    request_id: sanitizeOpaqueId(partial.request_id),
    service: partial.service ?? null,
    segment: partial.segment ?? null,
    city: partial.city ? sanitizeTrackingSlug(partial.city) : null,
    formula: partial.formula ? sanitizeTrackingSlug(partial.formula) : null,
    lead_type: partial.lead_type ?? null,
    estimated_value: estimatedValue,
    currency: estimatedValue !== null ? "MAD" : null,
    location,
    cta_location: ctaLocation,
    event_timestamp: partial.event_timestamp || new Date().toISOString(),
    environment: partial.environment || getRuntimeEnvironment(),
  };

  const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(payload as unknown as Record<string, unknown>);
  return payload;
}

function hasAlreadyTrackedLead(dedupKey: string): boolean {
  if (sentLeadEventIdsInMemory.has(dedupKey)) return true;
  if (typeof window === "undefined") return false;
  try {
    const raw = window.sessionStorage.getItem(SENT_LEADS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const found = list.includes(dedupKey);
    if (found) sentLeadEventIdsInMemory.add(dedupKey);
    return found;
  } catch {
    return false;
  }
}

function markLeadTracked(dedupKey: string): void {
  sentLeadEventIdsInMemory.add(dedupKey);
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(SENT_LEADS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(dedupKey)) {
      list.push(dedupKey);
      window.sessionStorage.setItem(SENT_LEADS_KEY, JSON.stringify(list.slice(-100)));
    }
  } catch {
    // ignore
  }
}

export interface TrackCommercialLeadParams {
  transactionId: string | number;
  eventId?: string | null;
  requestId?: string | null;
  service?: string | null;
  segment?: "particulier" | "entreprise" | "sav" | "candidat" | "b2c" | "b2b" | string | null;
  city?: string | null;
  formula?: string | null;
  leadType?: string | null;
  value?: number | null;
  currency?: string | null;
  eventTimestamp?: string | null;
  isCommercial?: boolean;
  idempotentReplay?: boolean;
  serverTrackingEvent?: Partial<AmDataLayerEventPayload> | null;
}

/**
 * Déclenche `generate_lead` UNIQUEMENT :
 * - après succès API commercial (HTTP 201), hors SAV/candidat et hors rejeu 200 ;
 * - avec consentement facultatif accordé ;
 * - en privilégiant les valeurs autoritaires retournées par Django (`serverTrackingEvent`).
 */
export function trackCommercialLead(params: TrackCommercialLeadParams): boolean {
  if (typeof window === "undefined") return false;
  if (!hasAnyOptionalConsent()) return false;
  if (params.isCommercial === false || params.idempotentReplay === true) return false;

  const segRaw = String(params.segment || "").trim().toLowerCase();
  if (
    segRaw === "sav" ||
    segRaw === "candidat" ||
    segRaw === "candidature" ||
    segRaw === "recrutement" ||
    segRaw === "existing" ||
    segRaw === "job"
  ) {
    return false;
  }

  const serverEvt = params.serverTrackingEvent;
  const txId = sanitizeOpaqueId(params.transactionId);
  const requestId = sanitizeOpaqueId(serverEvt?.request_id ?? params.requestId ?? txId);
  const eventId =
    sanitizeOpaqueId(serverEvt?.event_id ?? params.eventId) ||
    (requestId ? `evt_${requestId}` : null);

  if (!requestId || !eventId) return false;

  const dedupKey = `${requestId}:${eventId}`;
  const eventDedupKey = `evt:${eventId}`;
  if (hasAlreadyTrackedLead(dedupKey) || hasAlreadyTrackedLead(eventDedupKey)) {
    return false;
  }

  const segment = normalizeSegmentCode(serverEvt?.segment ?? params.segment) || "b2c";
  const formula = sanitizeTrackingSlug(serverEvt?.formula ?? params.formula);

  // G09 : liste positive stricte des 13 codes commerciaux (aucun fallback contact_commercial pour inconnu/vide/SAV/RH)
  const serverServiceRaw = serverEvt?.service ? String(serverEvt.service).trim().toLowerCase() : null;
  const resolvedService: AmServiceCode | null = serverServiceRaw
    ? (isCommercialServiceCode(serverServiceRaw) ? serverServiceRaw : null)
    : normalizeServiceCode(params.service, segment, formula);

  if (!resolvedService || !isCommercialServiceCode(resolvedService)) {
    return false;
  }

  const service: AmServiceCode = resolvedService;
  const leadType = inferLeadType(service, formula, serverEvt?.lead_type ?? params.leadType);

  const rawValue =
    serverEvt?.estimated_value !== undefined ? serverEvt.estimated_value : params.value;
  const estimatedValue =
    typeof rawValue === "number" && Number.isFinite(rawValue) && rawValue >= 0
      ? rawValue
      : null;

  markLeadTracked(dedupKey);

  publishAmDataLayerEvent("generate_lead", {
    event_id: eventId,
    request_id: requestId,
    service,
    segment,
    city: serverEvt?.city ?? params.city ?? null,
    formula,
    lead_type: leadType,
    estimated_value: estimatedValue,
    currency: estimatedValue !== null ? "MAD" : null,
    location: null,
    cta_location: null,
    event_timestamp: serverEvt?.event_timestamp ?? params.eventTimestamp ?? new Date().toISOString(),
  });
  return true;
}

export function trackPageView(
  pathname: string,
  searchParams?: URLSearchParams | null
): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;

  const path = (pathname || "/").replace(/\/+$/, "") || "/";
  // Exclure pages merci et parcours sensibles d'acquisition (TR-07 / R23)
  if (path.endsWith("/merci")) return;

  const routeInfo = resolveRouteServiceInfo(path, searchParams);
  publishAmDataLayerEvent("page_view", {
    event_id: generateOpaqueEventId("pv"),
    service: routeInfo?.service ?? null,
    segment: routeInfo?.segment ?? null,
    formula: routeInfo?.formula ?? null,
  });

  if (routeInfo) {
    publishAmDataLayerEvent("service_view", {
      event_id: generateOpaqueEventId("sv"),
      service: routeInfo.service,
      segment: routeInfo.segment,
      formula: routeInfo.formula,
    });
  }
}

export function trackFormulaSelected(
  rawService: string,
  formula: "ponctuel" | "abonnement" | string,
  opts?: { segment?: string | null; city?: string | null }
): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;

  const normFormula = sanitizeTrackingSlug(formula);
  const segment = normalizeSegmentCode(opts?.segment);
  const service = normalizeServiceCode(rawService, segment, normFormula);
  if (!service || !normFormula) return;

  publishAmDataLayerEvent("formula_selected", {
    event_id: generateOpaqueEventId("fm"),
    service,
    segment,
    city: opts?.city ?? null,
    formula: normFormula,
  });
}

export function trackPhoneClick(location: string, page?: string): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;

  const currentPath = page || window.location.pathname;
  if (currentPath.startsWith("/espace-employe")) return;
  if (currentPath.startsWith("/contact")) {
    const profil = new URLSearchParams(window.location.search).get("profil");
    if (profil === "existing" || profil === "job") return;
  }

  const routeInfo = resolveRouteServiceInfo(currentPath);
  const loc = sanitizeTrackingSlug(location) || "unknown";
  publishAmDataLayerEvent("phone_click", {
    event_id: generateOpaqueEventId("tel"),
    service: routeInfo?.service ?? null,
    segment: routeInfo?.segment ?? null,
    formula: routeInfo?.formula ?? null,
    location: loc,
    cta_location: loc,
  });
}

export function trackWhatsappClick(
  location: string,
  audience?: "particulier" | "entreprise",
  page?: string
): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;

  const currentPath = page || window.location.pathname;
  if (currentPath.startsWith("/espace-employe")) return;
  if (currentPath.startsWith("/contact")) {
    const profil = new URLSearchParams(window.location.search).get("profil");
    if (profil === "existing" || profil === "job") return;
  }

  const routeInfo = resolveRouteServiceInfo(currentPath);
  const loc = sanitizeTrackingSlug(location) || "unknown";
  publishAmDataLayerEvent("whatsapp_click", {
    event_id: generateOpaqueEventId("wa"),
    service: routeInfo?.service ?? null,
    segment: normalizeSegmentCode(audience) ?? routeInfo?.segment ?? null,
    formula: routeInfo?.formula ?? null,
    location: loc,
    cta_location: loc,
  });
}

export function trackBookingStart(service: string, mode?: string): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;

  const segment = normalizeSegmentCode(mode);
  const formula = mode === "subscription" || mode === "abonnement" ? "abonnement" : null;
  const serviceCode = normalizeServiceCode(service, segment, formula);

  publishAmDataLayerEvent("begin_booking", {
    event_id: generateOpaqueEventId("bb"),
    service: serviceCode,
    segment,
    formula,
  });
}
