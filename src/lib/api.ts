import { getAttributionPayload, MarketingAttributionPayload } from "./attribution";
import { trackCommercialLead, AmDataLayerEventPayload } from "./analytics";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export interface DemandePayload {
  service: string;
  segment: 'particulier' | 'entreprise';
  audience?: 'particulier' | 'entreprise';
  client_nom: string;
  client_phone: string;
  client_email?: string | null;
  client_whatsapp?: string | null;
  client_entity?: string | null;
  client_address?: string | null;
  client_ville?: string | null;
  client_quartier?: string | null;
  client_prenom?: string | null;
  date_intervention?: string | null;
  heure_intervention?: string | null;
  preference_horaire?: string | null;
  secteur_activite?: string | null;
  mode_contact_prefere?: string | null;
  frequency_label?: string | null;
  statut?: string;
  source?: string;
  is_devis?: boolean;
  prix?: string | number | null;
  promo_code?: string | null;
  frequency?: 'oneshot' | 'abonnement';
  idempotency_key?: string;
  attachment_ids?: string[];
  marketing_attribution?: MarketingAttributionPayload;
  formulaire_data?: any;
}

export interface GalleryItem {
  id: number;
  image: string;
  alt: string;
  caption: string;
  order: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface RelatedService {
  name?: string;
  label?: string;
  url?: string;
  ctaLabel?: string;
  is_recommended?: boolean;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string | null;
  banner_color: string;
  is_featured?: boolean;
  category: number | null;
  category_name?: string;
  category_details?: { id: number; name: string; slug: string } | null;
  author_display_name?: string;
  author_name?: string;
  meta_title?: string;
  meta_description?: string;
  author_details?: { id: number; first_name?: string; last_name?: string; full_name?: string } | null;
  published_at: string | null;
  created_at: string;
  tags: Tag[];
  gallery?: GalleryItem[];
  related_services?: Array<RelatedService | string>;
}

const TECHNICAL_ERROR_PATTERNS = [
  /\bhttp\s*\d{3}\b/i,
  /\bstatus\s*code\b/i,
  /\bfailed\s+to\s+fetch\b/i,
  /\bload\s+failed\b/i,
  /\bnetwork\s*error\b/i,
  /\btypeerror\b/i,
  /\bsyntaxerror\b/i,
  /\btraceback\b/i,
  /\bexception\b/i,
  /\bserializer\b/i,
  /\bcsrf\b/i,
  /\bsql\b/i,
  /\bjson\b/i,
  /\beconn/i,
  /\bthis\s+field\b/i,
  /\benter\s+a\s+valid\b/i,
  /\bensure\s+this\b/i,
  /\binternal\s+server\s+error\b/i,
  /\bbad\s+gateway\b/i,
  /\bservice\s+unavailable\b/i,
  /\bmime\b/i,
  /\bmaquette\b/i,
  /\bcôté\s+serveur\b/i,
  /\bce\s+champ\s+ne\s+peut\s+[eê]tre\s+nul\b/i,
];

function isFriendlyMessage(msg: string): boolean {
  const clean = msg.trim();
  if (!clean || clean.length > 260) return false;
  return !TECHNICAL_ERROR_PATTERNS.some((p) => p.test(clean));
}

function extractFriendlyApiError(rawText: string, status: number): string {
  if (status === 413) {
    return "Les fichiers sélectionnés sont trop volumineux. Merci de réduire leur taille ou leur nombre.";
  }
  if (status === 429) {
    return "Vous avez effectué plusieurs tentatives rapprochées. Merci de patienter quelques instants ou de nous contacter par téléphone / WhatsApp.";
  }
  if (status >= 500) {
    return "Le service est momentanément indisponible. Merci de réessayer dans quelques instants ou de nous contacter par téléphone / WhatsApp.";
  }

  try {
    const parsed = JSON.parse(rawText);
    if (typeof parsed === 'string' && isFriendlyMessage(parsed)) return parsed.trim();
    if (parsed && typeof parsed === 'object') {
      if (typeof parsed.detail === 'string' && isFriendlyMessage(parsed.detail)) return parsed.detail.trim();
      if (typeof parsed.message === 'string' && isFriendlyMessage(parsed.message)) return parsed.message.trim();
      for (const val of Object.values(parsed)) {
        if (Array.isArray(val) && typeof val[0] === 'string' && isFriendlyMessage(val[0])) {
          return val[0].trim();
        }
        if (typeof val === 'string' && isFriendlyMessage(val)) {
          return val.trim();
        }
      }
    }
  } catch {
    // non-JSON response
  }
  return "Votre demande n'a pas pu être enregistrée. Vérifiez vos informations et réessayez, ou contactez-nous directement par téléphone / WhatsApp.";
}

function toFriendlyNetworkError(error: unknown, fallback: string): Error {
  if (error instanceof Error && isFriendlyMessage(error.message)) {
    return error;
  }
  return new Error(fallback);
}

export async function uploadPublicAttachments(
  files: File[],
  formType: 'chantier' | 'post_sinistre' | 'recrutement' | 'contact'
): Promise<Array<{ id: string; original_name: string; size_bytes: number; mime_type: string }>> {
  if (!files.length) return [];
  const formData = new FormData();
  formData.append('form_type', formType);
  for (const file of files) {
    formData.append('files', file);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/public/attachments/`, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    console.error('Network error during uploadPublicAttachments:', err);
    throw new Error(
      "L'envoi de vos fichiers a échoué. Vérifiez votre connexion internet et réessayez."
    );
  }

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Upload error HTTP ${response.status}:`, errorText);
    throw new Error(extractFriendlyApiError(errorText, response.status));
  }

  const data = await response.json();
  return Array.isArray(data?.attachments) ? data.attachments : [];
}

export async function createDemande(payload: DemandePayload) {
  try {
    const attribution =
      payload.marketing_attribution ||
      (typeof window !== 'undefined' ? getAttributionPayload() : undefined);

    const enrichedPayload: DemandePayload = {
      ...payload,
      ...(payload.heure_intervention === null ? { heure_intervention: '' } : {}),
      ...(payload.preference_horaire === null ? { preference_horaire: '' } : {}),
      ...(attribution ? { marketing_attribution: attribution } : {}),
    };

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (enrichedPayload.idempotency_key) {
      headers['Idempotency-Key'] = enrichedPayload.idempotency_key;
    }

    const response = await fetch(`${API_URL}/api/public/demand/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(enrichedPayload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error HTTP ${response.status}:`, errorText);
      throw new Error(extractFriendlyApiError(errorText, response.status));
    }

    const result = await response.json();

    // Déclencher generate_lead uniquement après HTTP 201 commercial réussi (dédupliqué par ID opaque, zéro PII)
    if (typeof window !== 'undefined' && response.status === 201 && result?.id != null) {
      const parsedVal =
        typeof enrichedPayload.prix === 'number'
          ? enrichedPayload.prix
          : typeof enrichedPayload.prix === 'string'
            ? parseFloat(enrichedPayload.prix)
            : null;
      const formula =
        enrichedPayload.frequency === 'abonnement'
          ? 'abonnement'
          : enrichedPayload.frequency === 'oneshot'
            ? 'ponctuel'
            : null;
      trackCommercialLead({
        transactionId: `dem_${result.id}`,
        requestId: result.request_id || `dem_${result.id}`,
        eventId: result.event_id || null,
        service: enrichedPayload.service,
        segment: enrichedPayload.audience || enrichedPayload.segment,
        city: enrichedPayload.client_ville || null,
        formula,
        value: parsedVal && Number.isFinite(parsedVal) ? parsedVal : null,
        isCommercial: true,
        idempotentReplay: Boolean(result.idempotent_replay),
        serverTrackingEvent: (result.tracking_event as Partial<AmDataLayerEventPayload> | undefined) || null,
      });
    }

    return result;
  } catch (error) {
    console.error('Fetch error during createDemande:', error);
    throw toFriendlyNetworkError(
      error,
      "Impossible d'enregistrer votre demande pour le moment. Vérifiez votre connexion internet et réessayez, ou contactez-nous par téléphone / WhatsApp."
    );
  }
}

export interface ContactLeadPayload {
  segment?: 'entreprise' | 'particulier' | 'sav' | 'candidat';
  channel?: 'b2b_quote_modal' | 'contact_form' | 'sav_form' | 'recruitment_form' | 'airbnb_form' | 'other';
  entity_name: string;
  contact_name?: string;
  phone: string;
  email?: string;
  city?: string;
  service?: string;
  secteur_activite?: string;
  mode_contact_prefere?: string;
  booking_reference?: string;
  notes?: string;
  source_page?: string;
  landing_url?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  idempotency_key?: string;
  attachment_ids?: string[];
  marketing_attribution?: MarketingAttributionPayload;
  // CNDP-05 / CNDP-06 : preuves de consentement recrutement
  consent_application?: boolean;
  consent_future_missions?: boolean;
  consent_language?: string;
  consent_policy_version?: string;
  consent_captured_at?: string;
}

export async function createContactLead(
  payload: ContactLeadPayload
): Promise<{
  id: number;
  statut: string;
  is_commercial_lead?: boolean;
  idempotent_replay?: boolean;
  request_id?: string;
  event_id?: string;
  tracking_event?: Partial<AmDataLayerEventPayload>;
}> {
  try {
    // CNDP-05 / CNDP-12 : aucune donnée d'attribution publicitaire sur recrutement (candidat) ni SAV
    const isNonCommercialFlow = payload.segment === 'candidat' || payload.segment === 'sav';
    const attribution =
      isNonCommercialFlow
        ? undefined
        : payload.marketing_attribution ||
          (typeof window !== 'undefined' ? getAttributionPayload() : undefined);

    const enrichedPayload: ContactLeadPayload = {
      ...payload,
      ...(attribution
        ? {
            marketing_attribution: attribution,
            landing_url: payload.landing_url || attribution.landing_url || undefined,
            referrer: payload.referrer || attribution.referrer || undefined,
            utm_source: payload.utm_source || attribution.utm_source || undefined,
            utm_medium: payload.utm_medium || attribution.utm_medium || undefined,
            utm_campaign: payload.utm_campaign || attribution.utm_campaign || undefined,
            utm_content: payload.utm_content || attribution.utm_content || undefined,
            utm_term: payload.utm_term || attribution.utm_term || undefined,
            gclid: payload.gclid || attribution.gclid || undefined,
            gbraid: payload.gbraid || attribution.gbraid || undefined,
            wbraid: payload.wbraid || attribution.wbraid || undefined,
            fbclid: payload.fbclid || attribution.fbclid || undefined,
          }
        : {}),
    };

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (enrichedPayload.idempotency_key) {
      headers['Idempotency-Key'] = enrichedPayload.idempotency_key;
    }

    const response = await fetch(`${API_URL}/api/public/leads/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(enrichedPayload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error HTTP ${response.status}:`, errorText);
      throw new Error(extractFriendlyApiError(errorText, response.status));
    }

    const result = await response.json();

    if (
      typeof window !== 'undefined' &&
      response.status === 201 &&
      result?.id != null &&
      result?.is_commercial_lead !== false
    ) {
      trackCommercialLead({
        transactionId: `lead_${result.id}`,
        requestId: result.request_id || `lead_${result.id}`,
        eventId: result.event_id || null,
        service: enrichedPayload.service,
        segment: enrichedPayload.segment || 'entreprise',
        city: enrichedPayload.city || null,
        isCommercial: result.is_commercial_lead !== false,
        idempotentReplay: Boolean(result.idempotent_replay),
        serverTrackingEvent: result.tracking_event || null,
      });
    }

    return result;
  } catch (error) {
    console.error('Fetch error during createContactLead:', error);
    throw toFriendlyNetworkError(
      error,
      "Impossible d'envoyer votre message pour le moment. Vérifiez votre connexion internet et réessayez, ou contactez-nous par téléphone / WhatsApp."
    );
  }
}

export function normalizeMediaUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';
  trimmed = trimmed.replace(
    /^http:\/\/(agencemenage-api\.up\.railway\.app|agence-menage-api-preproduction\.up\.railway\.app)\b/i,
    'https://$1'
  );
  // C17 : en production, basculer toute origine média de test vers l'API de production approuvée
  // et rejeter toute origine non approuvée (liste blanche stricte)
  if (process.env.NEXT_PUBLIC_SITE_ENV === 'production') {
    if (/^https?:\/\/agence-menage-api-preproduction\.up\.railway\.app\b/i.test(trimmed)) {
      const prodBase = API_URL.includes('preproduction') ? 'https://agencemenage-api.up.railway.app' : API_URL;
      trimmed = trimmed.replace(/^https?:\/\/agence-menage-api-preproduction\.up\.railway\.app/i, prodBase);
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      try {
        const parsed = new URL(trimmed);
        const approvedProdHosts = new Set([
          'www.agencemenage.ma',
          'agencemenage.ma',
          'agencemenage-api.up.railway.app',
        ]);
        if (parsed.protocol !== 'https:' || !approvedProdHosts.has(parsed.hostname.toLowerCase())) {
          return '';
        }
      } catch {
        return '';
      }
    }
  }
  return trimmed;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const response = await fetch(`${API_URL}/api/public/blog/posts/`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    const list = data?.results ?? data;
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const cleanSlug = (slug || '').trim();
  if (!/^[a-z0-9_-]+$/i.test(cleanSlug)) {
    return null;
  }
  try {
    const response = await fetch(`${API_URL}/api/public/blog/posts/${encodeURIComponent(cleanSlug)}/`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data) || !data.title) {
      return null;
    }
    return data;
  } catch (error) {
    console.error(`Error fetching blog post ${cleanSlug}:`, error);
    return null;
  }
}

export interface ValidatePromoOptions {
  city?: string;
  bookingMode?: string;
  orderAmount?: number;
}

export interface ServerPricingMonth {
  offset: 0 | 1;
  name: string;
  count: number;
  has_passages: boolean;
  standard_count?: number;
  grand_count?: number;
  grand_date?: string | null;
  dates: string[];
  labor_net: number;
  labor_after_promo?: number;
  options_total: number;
  transport_total: number | null;
  transport_included_in_package?: number;
  transport_extra?: number | null;
  comparable_standard_total?: number;
  real_discount_amount?: number;
  total_before_promo?: number;
  total: number | null;
  has_complete_price: boolean;
  status_label?: string | null;
  applied_rule?: string | null;
  package_code?: string | null;
  package_label?: string | null;
  unit_standard_after_promo?: number | null;
}

export interface ServerPricingPromo {
  code: string;
  name?: string;
  version?: number;
  strategy?: string;
  applied_rule?: string;
  package_code?: string | null;
  package_label?: string | null;
  reduction_type: string;
  reduction_value: number;
  discount_amount: number;
  effective_discount_percent?: number;
  applied_on?: string;
  comparable_standard_total?: number;
  total_before_promo: number;
  total_after_promo: number;
  transport_included_in_package?: number;
  unit_standard_after_promo?: number;
  is_better_than_standard?: boolean;
  preserve_on_renewal?: boolean;
  recurring_monthly_total?: number | null;
  recurring_comparable_standard_total?: number | null;
}

export interface ServerPricingQuote {
  service_code: string;
  mode: "once" | "subscription" | "quote";
  currency: string;
  tax_mode: string;
  is_devis: boolean;
  has_complete_price: boolean;
  price_excludes_travel?: boolean;
  total: number | null;
  total_before_promo?: number | null;
  comparable_standard_total?: number | null;
  labor_eligible_for_promo?: number | null;
  options_total?: number | null;
  transport_total?: number | null;
  transport_included_in_package?: number;
  discount_rate?: number;
  primary_month_offset?: 0 | 1;
  primary_month_name?: string;
  is_start_month_prorata?: boolean;
  start_month_name?: string;
  start_month_count?: number;
  recurring_monthly_total?: number | null;
  recurring_comparable_standard_total?: number | null;
  recurring_month_name?: string | null;
  recurring_month_count?: number | null;
  months?: ServerPricingMonth[];
  promo?: ServerPricingPromo | null;
}

export interface ServerPricingQuoteResponse {
  ok: boolean;
  status: number;
  quote?: ServerPricingQuote;
  error?: string;
  reason_code?: string;
  field?: string;
  suggested_start_date?: string | null;
  min_passages?: number;
  actual_passages?: number;
}

export async function fetchPublicPricingQuote(
  payload: Record<string, unknown>,
  signal?: AbortSignal
): Promise<ServerPricingQuoteResponse> {
  try {
    const response = await fetch(`${API_URL}/api/public/pricing/quote/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      return { ok: true, status: response.status, quote: data as ServerPricingQuote };
    }
    return {
      ok: false,
      status: response.status,
      error: data?.detail || data?.promo_code || "Impossible de calculer le tarif avec ce code promotionnel.",
      reason_code: data?.reason_code,
      field: data?.field,
      suggested_start_date: data?.suggested_start_date || null,
      min_passages: data?.min_passages,
      actual_passages: data?.actual_passages,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { ok: false, status: 0, reason_code: 'aborted' };
    }
    return {
      ok: false,
      status: 0,
      error: "Erreur de connexion lors de la vérification du code promotionnel.",
      reason_code: 'network_error',
    };
  }
}

export async function validatePromoCode(
  code: string,
  segment?: string,
  service?: string,
  phone?: string,
  options?: ValidatePromoOptions
) {
  try {
    const body: Record<string, unknown> = { code, segment, service, phone };
    if (options?.city) body.city = options.city;
    if (options?.bookingMode) body.booking_mode = options.bookingMode;
    if (typeof options?.orderAmount === 'number' && !Number.isNaN(options.orderAmount)) {
      body.order_amount = options.orderAmount;
    }

    const response = await fetch(`${API_URL}/api/public/promos/validate/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Fetch error during validatePromoCode:', error);
    return { valid: false, message: "Erreur de connexion au serveur." };
  }
}

export interface Holiday {
  id: number;
  type: string;
  type_display?: string;
  date: string;
  annee: number;
  jours_avant: number;
  jours_apres: number;
  actif: boolean;
  majoration_pourcentage: number;
  debut_suspension?: string;
  fin_suspension?: string;
}

export async function getJoursFeries(annee?: number): Promise<Holiday[]> {
  try {
    const endpoint = `${API_URL}/api/public/jours-feries/${annee ? `?annee=${annee}` : ''}`;
    const response = await fetch(endpoint, {
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    const list: Holiday[] = Array.isArray(data) ? data : data.results || [];
    return list.filter((h) => h.actif !== false);
  } catch (error) {
    console.error('Fetch error during getJoursFeries:', error);
    return [];
  }
}

