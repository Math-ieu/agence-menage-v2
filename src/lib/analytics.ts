import { getStoredConsent } from "@/lib/consent";
import { pushDataLayer } from "@/lib/v32-utils";

const SENT_LEADS_KEY = "am_sent_lead_events_v1";

function hasAlreadyTrackedLead(transactionId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.sessionStorage.getItem(SENT_LEADS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    return list.includes(transactionId);
  } catch {
    return false;
  }
}

function markLeadTracked(transactionId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(SENT_LEADS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(transactionId)) {
      list.push(transactionId);
      window.sessionStorage.setItem(SENT_LEADS_KEY, JSON.stringify(list.slice(-50)));
    }
  } catch {
    // ignore
  }
}

export interface TrackCommercialLeadParams {
  transactionId: string | number;
  service?: string;
  segment?: "particulier" | "entreprise" | "sav" | "candidat" | string;
  city?: string;
  value?: number | null;
  currency?: string;
  isCommercial?: boolean;
  idempotentReplay?: boolean;
}

/**
 * Déclenche l'événement principal `generate_lead` UNIQUEMENT :
 * - après succès API commercial (HTTP 201),
 * - hors SAV et hors candidature recrutement,
 * - hors rejeu idempotent (zéro doublon),
 * - avec consentement accepté,
 * - dédupliqué par identifiant opaque (AUCUNE donnée personnelle PII dans dataLayer).
 */
export function trackCommercialLead(params: TrackCommercialLeadParams): boolean {
  if (typeof window === "undefined") return false;
  if (getStoredConsent() !== "accepted") return false;
  if (params.isCommercial === false || params.idempotentReplay === true) return false;

  const seg = String(params.segment || "").toLowerCase();
  if (seg === "sav" || seg === "candidat" || seg === "existing" || seg === "job") {
    return false;
  }

  const txId = String(params.transactionId || "").trim();
  if (!txId || hasAlreadyTrackedLead(txId)) {
    return false;
  }

  markLeadTracked(txId);

  const payload: Record<string, unknown> = {
    event: "generate_lead",
    transaction_id: txId,
    lead_segment: seg || "particulier",
    service_name: params.service || "",
    city: params.city || "",
    currency: params.currency || "MAD",
  };
  if (typeof params.value === "number" && Number.isFinite(params.value) && params.value > 0) {
    payload.value = params.value;
  }

  pushDataLayer(payload);
  return true;
}

/** Événement secondaire séparé pour clic téléphone (ne compte pas comme lead principal). */
export function trackPhoneClick(location: string, page?: string): void {
  if (typeof window === "undefined") return;
  if (getStoredConsent() !== "accepted") return;
  pushDataLayer({
    event: "phone_click",
    location,
    page: page || window.location.pathname,
  });
}

/** Événement secondaire séparé pour clic WhatsApp (ex. location="dock_mobile"). */
export function trackWhatsappClick(location: string, audience?: "particulier" | "entreprise", page?: string): void {
  if (typeof window === "undefined") return;
  if (getStoredConsent() !== "accepted") return;
  pushDataLayer({
    event: "whatsapp_click",
    location,
    audience: audience || "particulier",
    page: page || window.location.pathname,
  });
}

/** Événement secondaire début de configuration / réservation. */
export function trackBookingStart(service: string, mode?: string): void {
  if (typeof window === "undefined") return;
  if (getStoredConsent() !== "accepted") return;
  pushDataLayer({
    event: "begin_booking",
    service_name: service,
    booking_mode: mode || "once",
  });
}
