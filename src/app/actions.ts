"use server";

import { Resend } from 'resend';
import { z } from 'zod';
import { headers } from 'next/headers';
import { getSurchargeDetails } from '@/lib/pricing';

const resend = new Resend(process.env.RESEND_API_KEY);
const RESEND_FROM = process.env.RESEND_FROM_EMAIL || 'Agence Ménage <onboarding@resend.dev>';
const DEFAULT_AGENCY_NOTIFICATION_NUMBERS = [
  '+212664331463',
  '+212664267811',
  '+212664226790',
  '+212619900923',
];
const AGENCY_NOTIFICATION_NUMBERS = (process.env.AGENCY_NOTIFICATION_NUMBERS || '')
  .split(',')
  .map((n) => n.trim())
  .filter(Boolean);
const STAFF_WHATSAPP_NUMBERS =
  AGENCY_NOTIFICATION_NUMBERS.length > 0
    ? AGENCY_NOTIFICATION_NUMBERS
    : DEFAULT_AGENCY_NOTIFICATION_NUMBERS;

const rateLimitStore = new Map<string, number[]>();

function checkRateLimit(bucket: string, key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateLimitStore.size > 5000) {
    for (const [entryKey, timestamps] of rateLimitStore.entries()) {
      if (!timestamps.some((t) => now - t < windowMs)) {
        rateLimitStore.delete(entryKey);
      }
    }
  }
  const compositeKey = `${bucket}:${key}`;
  const recent = (rateLimitStore.get(compositeKey) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    rateLimitStore.set(compositeKey, recent);
    return false;
  }
  recent.push(now);
  rateLimitStore.set(compositeKey, recent);
  return true;
}

async function getClientIp(): Promise<string> {
  try {
    const reqHeaders = await headers();
    const forwarded = reqHeaders.get('x-forwarded-for');
    if (forwarded) {
      return forwarded.split(',')[0].trim() || 'unknown';
    }
    return reqHeaders.get('x-real-ip')?.trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}

async function verifyTurnstileIfConfigured(token?: unknown): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return true;
  }
  if (typeof token !== 'string' || !token.trim()) {
    return false;
  }
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token.trim() }),
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const payload = await res.json();
    return Boolean(payload?.success);
  } catch {
    return false;
  }
}

function sanitizeSubject(value: unknown): string {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeText(value: unknown): string {
  return escapeHtml(String(value ?? ''));
}

const optionalShortString = (maxLen: number) =>
  z.string().trim().max(maxLen).optional().default('');

const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.union([z.literal(''), z.string().trim().email().max(254)]).optional().default(''),
  phoneNumber: z.string().trim().min(1).max(40),
  whatsappNumber: optionalShortString(40),
  message: z.string().trim().min(1).max(5000),
  turnstileToken: z.string().trim().max(2048).optional(),
});

const b2bQuoteSchema = z.object({
  entityName: z.string().trim().min(1).max(200),
  phoneNumber: z.string().trim().min(1).max(40),
  city: z.string().trim().min(1).max(120),
  service: optionalShortString(200),
  notes: optionalShortString(3000),
  attribution: z.record(z.string(), z.unknown()).optional(),
  turnstileToken: z.string().trim().max(2048).optional(),
});

const employeeSchema = z.object({
  firstName: z.string().trim().min(1).max(120),
  lastName: z.string().trim().min(1).max(120),
  phoneNumber: z.string().trim().min(1).max(40),
  whatsappNumber: optionalShortString(40),
  position: z.string().trim().max(150),
  experience: z.string().trim().max(150),
  languages: z.array(z.string().trim().max(60)).max(20).optional().default([]),
  nationality: z.string().trim().max(100),
  neighborhood: z.string().trim().max(200),
  city: z.string().trim().max(120),
  turnstileToken: z.string().trim().max(2048).optional(),
});

const bookingMetaSchema = z.object({
  serviceName: z.string().trim().min(1).max(200),
  price: z.union([
    z.number().finite().nonnegative().max(10_000_000),
    z.string().trim().max(100),
  ]),
  isEntreprise: z.boolean().optional().default(false),
  data: z.record(z.string(), z.unknown()),
});

export async function sendContactEmail(formData: {
  name: string;
  email: string;
  phoneNumber: string;
  whatsappNumber: string;
  message: string;
  turnstileToken?: string;
}) {
  try {
    const parsed = contactSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: "Champs de contact invalides." };
    }
    const input = parsed.data;

    const ip = await getClientIp();
    if (!checkRateLimit('contact', ip, 10, 60 * 60 * 1000)) {
      return { success: false, error: "Trop de requêtes. Veuillez patienter avant de réessayer." };
    }
    if (!(await verifyTurnstileIfConfigured(input.turnstileToken))) {
      return { success: false, error: "Vérification anti-robot échouée." };
    }

    const { data, error } = await resend.emails.send({
      from: RESEND_FROM,
      to: ['notification@agencemenage.ma'],
      subject: sanitizeSubject(`Nouveau message de contact: ${input.name}`),
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #333;">
  <div style="text-align: center; border-bottom: 2px solid #edba54; padding-bottom: 10px; margin-bottom: 20px;">
    <h2 style="color: #edba54; margin: 0;">
      CONTACT
    </h2>
    <h3 style="color: #edba54; margin: 0;">
      MESSAGE DEPUIS LE SITE
    </h3>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Informations Client</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Nom:</strong></td><td>${escapeText(input.name)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Téléphone:</strong></td><td>${escapeText(input.phoneNumber)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>WhatsApp:</strong></td><td>${escapeText(input.whatsappNumber || "Non spécifié")}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Email:</strong></td><td>${escapeText(input.email || "Non spécifié")}</td></tr>
    </table>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Message</h3>
    <p style="background: #f9f9f9; padding: 10px; border-radius: 5px; margin: 0;">${escapeText(input.message).replace(/\n/g, '<br>')}</p>
  </div>
  <footer style="margin-top: 30px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #eee; padding-top: 10px;">
    Envoyé via le formulaire de contact - Agence Ménage
  </footer>
</div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error: "Erreur lors de l'envoi du message." };
    }

    return { success: true, data };
  } catch (err) {
    console.error("Action error:", err);
    return { success: false, error: "Une erreur est survenue lors de l'envoi du message." };
  }
}

const ALLOWED_B2B_ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "landing_url",
  "referrer",
] as const;

type B2BAttributionKey = (typeof ALLOWED_B2B_ATTRIBUTION_KEYS)[number];
export type B2BAttribution = Partial<Record<B2BAttributionKey, string>> & {
  marketing_attribution?: Record<string, unknown>;
};

/** Records a B2B contact lead in the back-office API (`ContactLead`) and sends an internal Resend notification email (without creating a Demande or sending B2C WhatsApp). */
export async function sendB2BQuoteEmail(formData: {
  entityName: string;
  phoneNumber: string;
  city: string;
  service: string;
  notes?: string;
  attribution?: B2BAttribution;
  turnstileToken?: string;
}) {
  const parsed = b2bQuoteSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      leadId: null,
      emailSent: false,
      error: "Champs obligatoires manquants ou invalides",
    };
  }
  const input = parsed.data;

  const ip = await getClientIp();
  if (!checkRateLimit('b2b', ip, 10, 60 * 60 * 1000)) {
    return {
      success: false,
      leadId: null,
      emailSent: false,
      error: "Trop de requêtes. Veuillez patienter.",
    };
  }
  if (!(await verifyTurnstileIfConfigured(input.turnstileToken))) {
    return {
      success: false,
      leadId: null,
      emailSent: false,
      error: "Vérification anti-robot échouée.",
    };
  }

  const cleanEntity = input.entityName;
  const cleanPhone = input.phoneNumber;
  const cleanCity = input.city;
  const cleanService = sanitizeSubject(input.service);
  const cleanNotes = input.notes;

  if (!cleanEntity || !cleanPhone || !cleanCity) {
    return {
      success: false,
      leadId: null,
      emailSent: false,
      error: "Champs obligatoires manquants",
    };
  }

  const cleanAttribution: B2BAttribution = {};
  if (formData.attribution && typeof formData.attribution === "object") {
    for (const key of ALLOWED_B2B_ATTRIBUTION_KEYS) {
      const val = formData.attribution[key];
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (trimmed) {
          cleanAttribution[key] = trimmed;
        }
      }
    }
    if (
      formData.attribution.marketing_attribution &&
      typeof formData.attribution.marketing_attribution === "object"
    ) {
      cleanAttribution.marketing_attribution = formData.attribution.marketing_attribution;
    }
  }

  const subjectEntity = cleanEntity.replace(/[\r\n]+/g, " ");
  const serviceLabel = cleanService || "Entretien de bureaux";

  let leadId: number | null = null;
  try {
    const { createContactLead } = await import("@/lib/api");
    const created = await createContactLead({
      segment: "entreprise",
      channel: "b2b_quote_modal",
      entity_name: cleanEntity,
      contact_name: cleanEntity,
      phone: cleanPhone,
      city: cleanCity,
      service: serviceLabel,
      notes: cleanNotes,
      source_page: "home_v32_b2b_modal",
      ...(cleanAttribution as Record<string, unknown>),
    });
    leadId = typeof created?.id === "number" ? created.id : null;
  } catch (apiErr) {
    console.error("Erreur lors de l'enregistrement du lead B2B dans l'API:", apiErr);
  }

  if (leadId === null) {
    return {
      success: false,
      leadId: null,
      emailSent: false,
      error: "Erreur lors de l'enregistrement du lead dans le back-office",
    };
  }

  const safeLeadId = String(leadId).replace(/[\r\n]+/g, " ");
  const campaignAttributionEntries = (
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"] as const
  )
    .filter((k) => Boolean(cleanAttribution[k]))
    .map((k) => `${k}=${escapeHtml(cleanAttribution[k]!)}`);

  let emailSent = false;
  try {
    const { error } = await resend.emails.send({
      from: RESEND_FROM,
      to: ['notification@agencemenage.ma'],
      subject: sanitizeSubject(`Nouveau lead entreprise #${safeLeadId}: ${serviceLabel} - ${subjectEntity}`),
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #333;">
  <div style="text-align: center; border-bottom: 2px solid #edba54; padding-bottom: 10px; margin-bottom: 20px;">
    <h2 style="color: #edba54; margin: 0;">
      ENTREPRISES
    </h2>
    <h3 style="color: #edba54; margin: 0;">
      NOUVEAU LEAD DEPUIS LE SITE
    </h3>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Informations Client</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Référence lead :</strong></td><td>#${escapeHtml(safeLeadId)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Nom / entreprise:</strong></td><td>${escapeHtml(cleanEntity)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Téléphone:</strong></td><td>${escapeHtml(cleanPhone)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Ville / sites:</strong></td><td>${escapeHtml(cleanCity)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Service souhaité:</strong></td><td>${escapeHtml(serviceLabel)}</td></tr>
    </table>
  </div>
  ${cleanNotes ? `
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Précisions</h3>
    <p style="background: #f9f9f9; padding: 10px; border-radius: 5px; margin: 0;">${escapeHtml(cleanNotes).replace(/\n/g, '<br>')}</p>
  </div>
  ` : ""}
  ${campaignAttributionEntries.length > 0 ? `
  <p style="font-size: 12px; color: #475569; background: #f8fafc; padding: 8px 10px; border-radius: 5px; margin: 0 0 12px 0;">
    <strong>Origine / Attribution :</strong> ${campaignAttributionEntries.join(" · ")}
  </p>
  ` : ""}
  <footer style="margin-top: 30px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #eee; padding-top: 10px;">
    Envoyé via le formulaire de devis entreprise - Agence Ménage
  </footer>
</div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
    } else {
      emailSent = true;
    }
  } catch (err) {
    console.error("Resend email exception:", err);
  }

  return {
    success: true,
    leadId,
    emailSent,
    error: null,
  };
}

export async function sendEmployeeEmail(formData: {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  whatsappNumber: string;
  position: string;
  experience: string;
  languages: string[];
  nationality: string;
  neighborhood: string;
  city: string;
  turnstileToken?: string;
}) {
  try {
    const parsed = employeeSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: "Champs de candidature invalides." };
    }
    const input = parsed.data;

    const ip = await getClientIp();
    if (!checkRateLimit('employee', ip, 10, 60 * 60 * 1000)) {
      return { success: false, error: "Trop de requêtes. Veuillez patienter." };
    }
    if (!(await verifyTurnstileIfConfigured(input.turnstileToken))) {
      return { success: false, error: "Vérification anti-robot échouée." };
    }

    const { data, error } = await resend.emails.send({
      from: RESEND_FROM,
      to: ['notification@agencemenage.ma'],
      subject: sanitizeSubject(`Nouvelle Candidature: ${input.firstName} ${input.lastName} - ${input.position}`),
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #333;">
  <div style="text-align: center; border-bottom: 2px solid #edba54; padding-bottom: 10px; margin-bottom: 20px;">
    <h2 style="color: #edba54; margin: 0;">
      RECRUTEMENT
    </h2>
    <h3 style="color: #edba54; margin: 0;">
      ESPACE EMPLOYE
    </h3>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Informations Candidat</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Nom:</strong></td><td>${escapeText(input.lastName)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Prénom:</strong></td><td>${escapeText(input.firstName)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Téléphone:</strong></td><td>${escapeText(input.phoneNumber)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>WhatsApp:</strong></td><td>${escapeText(input.whatsappNumber || "Non spécifié")}</td></tr>
    </table>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Détails de la Candidature</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Poste souhaité:</strong></td><td>${escapeText(input.position)}</td></tr>
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Expérience:</strong></td><td>${escapeText(input.experience)}</td></tr>
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Langues:</strong></td><td>${input.languages.map(escapeText).join(", ")}</td></tr>
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Nationalité:</strong></td><td>${escapeText(input.nationality)}</td></tr>
    </table>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Localisation</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Ville:</strong></td><td>${escapeText(input.city)}</td></tr>
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Adresse:</strong></td><td>${escapeText(input.neighborhood)}</td></tr>
    </table>
  </div>
  <footer style="margin-top: 30px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #eee; padding-top: 10px;">
    Envoyé via l'Espace Employé - Agence Ménage
  </footer>
</div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error: "Erreur lors de l'envoi de la candidature." };
    }

    return { success: true, data };
  } catch (err) {
    console.error("Action error:", err);
    return { success: false, error: "Une erreur est survenue lors de l'envoi." };
  }
}

export async function sendBookingEmailResend(serviceName: string, rawData: any, price: string | number, isEntreprise: boolean = false) {
  try {
    const parsedMeta = bookingMetaSchema.safeParse({
      serviceName,
      price,
      isEntreprise,
      data: rawData && typeof rawData === 'object' ? rawData : {},
    });
    if (!parsedMeta.success) {
      return { success: false, apiSuccess: false, emailSent: false, data: null, error: "Données de réservation invalides." };
    }
    const data: Record<string, any> = { ...parsedMeta.data.data };
    serviceName = parsedMeta.data.serviceName;
    isEntreprise = parsedMeta.data.isEntreprise;

    const ip = await getClientIp();
    const phoneKey = String(data.phoneNumber || '').replace(/\D/g, '');
    if (!checkRateLimit('booking-ip', ip, 12, 60 * 60 * 1000) || (phoneKey && !checkRateLimit('booking-phone', phoneKey, 6, 60 * 60 * 1000))) {
      return { success: false, apiSuccess: false, emailSent: false, data: null, error: "Trop de tentatives. Veuillez réessayer plus tard." };
    }
    if (!(await verifyTurnstileIfConfigured(data.turnstileToken))) {
      return { success: false, apiSuccess: false, emailSent: false, data: null, error: "Vérification anti-robot échouée." };
    }

    if (typeof data.discountRate === 'number') {
      data.discountRate = Math.min(100, Math.max(0, data.discountRate));
    }
    if (typeof data.discountAmount === 'number' && data.discountAmount < 0) {
      data.discountAmount = 0;
    }

    const promoInput = String(data.promoCodeInput || data.promoCode || '').trim();
    if (promoInput) {
      try {
        const { validatePromoCode } = await import('@/lib/api');
        const promoCheck = await validatePromoCode(
          promoInput,
          isEntreprise ? 'entreprise' : 'particulier',
          serviceName,
          String(data.phoneNumber || ''),
          {
            city: String(data.city || ''),
            bookingMode: data.frequency === 'subscription' || data.is_subscription === true ? 'abonnement' : 'oneshot',
            orderAmount: typeof price === 'number' ? price : undefined,
          }
        );
        if (!promoCheck?.valid) {
          data.promoCodeId = null;
          delete data.promoCodeInput;
          delete data.promoCode;
        } else if (typeof promoCheck.id === 'number') {
          data.promoCodeId = promoCheck.id;
        }
      } catch {
        data.promoCodeId = null;
      }
    }

    const optionalServices = [];
    const isBureaux = serviceName.toLowerCase().includes("bureaux");
    if (isBureaux) {
      if (data.additionalServices && typeof data.additionalServices.produitsEtOutils === "boolean") {
        if (data.additionalServices.produitsEtOutils) {
          optionalServices.push("Ménage avec produits");
        } else {
          optionalServices.push("Ménage sans produits");
        }
      }
    } else {
      if (data.additionalServices?.produitsEtOutils) {
        optionalServices.push("Produits de ménage : 90 MAD");
      }
    }
    if (data.additionalServices?.torchonsEtSerpierres && !isBureaux) {
      optionalServices.push("Torchons et serpillères : 40 MAD");
    }
    if (data.additionalServices?.nettoyageTerrasse) {
      optionalServices.push("Nettoyage Terrasse : 500 MAD");
    }
    if (data.additionalServices?.baiesVitrees) {
      optionalServices.push("Baies Vitrées : Sur devis");
    }
    if (data.intensiveOption || data.cleanlinessType === "intensif") optionalServices.push("Option Intensif");
    if (data.additionalServices?.reassortConso) {
      optionalServices.push("Réassort consommables : 25 MAD");
    }
    if (data.additionalServices?.setsDeLinge && data.additionalServices?.setsDeLingeCount > 0) {
      const setsCost = data.additionalServices.setsDeLingeCost ?? data.additionalServices.setsDeLingeCount * 90;
      optionalServices.push(`Sets de linge supplémentaires (${data.additionalServices.setsDeLingeCount}) : ${setsCost} MAD`);
    }
    if (data.additionalServices?.articlesHorsSet && data.additionalServices?.articlesHorsSetCount > 0) {
      const extraCost = data.additionalServices.articlesHorsSetCost ?? data.additionalServices.articlesHorsSetCount * 5;
      optionalServices.push(`Articles hors set (${data.additionalServices.articlesHorsSetCount}) : ${extraCost} MAD`);
    }

    // Format date with day name
    let formattedDateWithDay = data.schedulingDate || "-";
    if (data.schedulingDate) {
      try {
        const dateObj = new Date(data.schedulingDate);
        if (!isNaN(dateObj.getTime())) {
          const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
          const dayName = days[dateObj.getDay()];
          // Assuming schedulingDate is already in a readable format, otherwise format it
          // If it's YYYY-MM-DD, we can just prepend the day name
          formattedDateWithDay = `${dayName}. ${data.schedulingDate}`;
        }
      } catch (e) {
        console.error("Date formatting error:", e);
      }
    }

    const surfaceValue = data.officeSurface || data.surfaceArea || data.surface || "";
    const formattedSurface = surfaceValue ? `${surfaceValue} m²` : "";

    let natureLabel = "-";
    if (serviceName === "Nettoyage d'urgence" || serviceName.toLowerCase().includes("post-sinistre")) {
      const natureLabels: Record<string, string> = {
        'sinistre': 'Nettoyage après sinistre',
        'event': 'Nettoyage post/après évènement',
        'express': 'Remise en état express',
        'autre': 'Autre situation urgente (à préciser)'
      };
      natureLabel = natureLabels[data.interventionNature] || data.interventionNature || "-";
    }

    if (serviceName === "Ménage post-déménagement") {
      natureLabel = `État: ${data.accommodationState || "-"}, Salissure: ${data.cleanlinessType || "-"}`;
    }

    const individual_name = [data.firstName, data.lastName].filter(Boolean).join(" ");
    const client_name = data.contactPerson || individual_name || data.entityName || "Client";
    const isSubscription = data.frequency === "subscription" || data.is_subscription === true;
    const frequency = !isSubscription ? "Une fois" : `Abonnement ( ${data.frequencyLabel || data.subFrequency || "Mensuel"} )`;

    if (isSubscription) {
      data.is_subscription = true;
      data.frequency = 'subscription';
      if (!data.frequence) data.frequence = data.subFrequency || '2foisParSemaine';
      if (!data.jours_passage && data.joursPassage) data.jours_passage = data.joursPassage;
      if (!data.date_debut && data.schedulingDate) data.date_debut = data.schedulingDate;
      if (!data.date_premiere_intervention && data.schedulingDate) data.date_premiere_intervention = data.schedulingDate;
    }

    const scheduling_time = data.schedulingType === 'fixed' || (!data.schedulingType && data.fixedTime) ? data.fixedTime : (data.schedulingTime === 'morning' ? 'Le matin' : data.schedulingTime === 'afternoon' ? "L'après midi" : data.schedulingTime);

    // Surcharge determination
    let holidaysList: any[] = [];
    try {
      const { getJoursFeries } = await import('@/lib/api');
      holidaysList = await getJoursFeries();
    } catch {
      holidaysList = [];
    }

    const surchargeInfo = getSurchargeDetails(
      data.schedulingDate,
      data.schedulingType,
      data.fixedTime,
      data.schedulingTime,
      holidaysList,
      isSubscription
    );
    const surchargeLabel = data.surchargeLabel || surchargeInfo.label;
    let surchargeAmount = data.surchargeAmount;
    let basePrice = data.baseServicePrice || data.basePrice;

    if (surchargeInfo.multiplier > 1 && (!surchargeAmount || !basePrice) && typeof price === 'number') {
      const estimatedBase = Math.round(price / surchargeInfo.multiplier);
      basePrice = basePrice || estimatedBase;
      surchargeAmount = surchargeAmount || (price - estimatedBase);
    }

    // Dynamic fields
    const isGardeMalade = serviceName.toLowerCase().includes("garde malade");
    const patientProfile = isGardeMalade && (data.patientAge || data.patientGender) ? `${data.patientAge || "-"} ans, ${data.patientGender || "-"}` : null;

    // Notes consolidation
    const notesList = [data.changeRepereNotes, data.additionalNotes, data.notes];
    if (!isGardeMalade) {
      notesList.unshift(data.careAddress);
    }
    const combinedNotes = notesList.filter(Boolean).filter(n => n !== data.healthIssues).join(". ");

    // For Ménage Standard, format the rooms description into type_habitation for the back-office
    if (serviceName.toLowerCase() === "ménage standard") {
      const roomLabels: Record<string, string> = {
        cuisine: "Cuisine",
        suiteAvecBain: "Suite avec bain",
        suiteSansBain: "Suite sans bain",
        salleDeBain: "Salle de bain",
        chambre: "Chambre",
        salonMarocain: "Salon Marocain",
        salonEuropeen: "Salon Européen",
        toilettesLavabo: "Toilettes/Lavabo",
        rooftop: "Rooftop/Terrasse",
        escalier: "Escalier"
      };
      
      const roomsSummary = data.rooms 
        ? Object.entries(data.rooms)
            .filter(([_, v]) => (v as number) > 0)
            .map(([k, v]) => `${v} ${roomLabels[k] || k}`)
            .join(", ")
        : "";
      
      if (roomsSummary) {
        const propertyTypeLabel = data.propertyType 
          ? data.propertyType.charAt(0).toUpperCase() + data.propertyType.slice(1)
          : "";
        data.type_habitation = propertyTypeLabel 
          ? `${propertyTypeLabel} (${roomsSummary})` 
          : roomsSummary;
      }
    }

    // General mapping for other services if not already set (for back-office list view)
    if (!data.type_habitation && !data.structure_type) {
      const pType = data.propertyType || data.structureType || data.careLocation;
      const surface = data.officeSurface || (data.surfaceArea ? `${data.surfaceArea} m²` : (data.surface ? `${data.surface} m²` : ""));
      
      if (pType || surface) {
        const label = typeof pType === 'string' && pType ? pType.charAt(0).toUpperCase() + pType.slice(1) : "";
        const formatted = label && surface ? `${label} (${surface})` : (label || surface);
        
        if (isEntreprise) {
          data.structure_type = formatted;
        } else {
          data.type_habitation = formatted;
        }
      }
    }

    if (isGardeMalade) {
      if (data.patientAge && !data.age_personne) data.age_personne = data.patientAge;
      if (data.patientGender && !data.sexe_personne) data.sexe_personne = data.patientGender;
      if (data.mobility && !data.mobilite) data.mobilite = data.mobility;
      if (data.healthIssues && !data.situation_medicale) data.situation_medicale = data.healthIssues;
      if (data.careLocation && !data.lieu_garde) data.lieu_garde = data.careLocation;
      if (data.careAddress && !data.adresse_garde) data.adresse_garde = data.careAddress;
    }

    // --- ENREGISTREMENT API BACK-OFFICE ---
    let apiSuccess = false;
    try {
      const { createDemande } = await import('@/lib/api');
      
      let parsedPrix: string | null = null;
      let isDevis = false;

      if (typeof price === 'number') {
        parsedPrix = price.toString();
        isDevis = false;
      } else if (typeof price === 'string') {
        const cleanPrice = price.trim();
        const lowerPrice = cleanPrice.toLowerCase();
        if (lowerPrice.includes('devis') || lowerPrice.includes('rappel') || lowerPrice.includes('gratuit') || !cleanPrice) {
          parsedPrix = null;
          isDevis = true;
        } else {
          const numericStr = cleanPrice.replace(/[^0-9.,]/g, '').replace(',', '.').trim();
          if (numericStr && !isNaN(Number(numericStr))) {
            parsedPrix = Number(numericStr).toString();
            isDevis = false;
          } else {
            parsedPrix = null;
            isDevis = true;
          }
        }
      }

      const firstHour = Array.isArray(data.jours_passage) && data.jours_passage.length > 0 && data.jours_passage[0]?.heure_debut
        ? data.jours_passage[0].heure_debut
        : '';
      
      const rawDate = data.schedulingDate || data.date_debut || null;
      const cleanDate = rawDate && typeof rawDate === 'string' && rawDate.trim() !== '' ? rawDate.trim() : null;

      const cleanerCount = data.numberOfPeople || data.nb_intervenants || data.nb_intervenantes || data.nb_personnel || 1;
      const durationHours = Number(data.duration || data.duree_heures || data.nb_heures || data.duree || 4);
      const enrichedFormData = {
        ...data,
        numberOfPeople: cleanerCount,
        nb_intervenants: cleanerCount,
        nb_intervenantes: cleanerCount,
        nb_personnel: cleanerCount,
        duration: durationHours,
        duree_heures: durationHours,
        nb_heures: durationHours,
        duree: durationHours,
      };

      const apiPayload = {
        service: serviceName,
        segment: isEntreprise ? 'entreprise' as const : 'particulier' as const,
        client_nom: isEntreprise ? (data.contactPerson || data.entityName || '') : (data.lastName || client_name || ''),
        client_prenom: isEntreprise ? '' : (data.firstName || ''),
        client_phone: data.phoneNumber || '',
        client_email: data.email || '',
        client_whatsapp: data.whatsappNumber || '',
        client_entity: data.entityName || '',
        client_ville: data.city || '',
        client_quartier: data.neighborhood || '',
        client_address: data.careAddress || data.neighborhood || '',
        date_intervention: cleanDate,
        heure_intervention: firstHour || scheduling_time || '',
        preference_horaire: data.schedulingTime === 'morning' ? 'matin' : (data.schedulingTime === 'afternoon' ? 'apres_midi' : (data.schedulingTime || '')),
        frequency_label: data.frequencyLabel || data.subFrequency || (isSubscription ? 'Abonnement' : 'Une fois'),
        statut: 'en_attente',
        source: 'site',
        is_devis: isDevis,
        prix: parsedPrix,
        frequency: isSubscription ? 'abonnement' as const : 'oneshot' as const,
        nb_intervenants: cleanerCount,
        promo_code: data.promoCodeId || null,
        formulaire_data: enrichedFormData
      };
      
      await createDemande(apiPayload);
      apiSuccess = true;
      console.log('Demande successfully saved via Django API');
    } catch (apiError) {
      console.error("Erreur lors de l'enregistrement de la demande dans l'API:", apiError);
    }
    // --------------------------------------

    let emailSent = false;
    let resData = null;

    try {
      const emailSubject = sanitizeSubject(`Nouvelle Réservation: ${isSubscription ? '[ABONNEMENT] ' : ''}${serviceName} - ${client_name}`);
      const emailResult = await resend.emails.send({
        from: RESEND_FROM,
        to: ['notification@agencemenage.ma'],
        subject: emailSubject,
        html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #333;">
  <div style="text-align: center; border-bottom: 2px solid #edba54; padding-bottom: 12px; margin-bottom: 20px;">
    <div style="margin-bottom: 8px;">
      <span style="display: inline-block; background-color: ${isSubscription ? '#166534' : '#175e5c'}; color: #ffffff; padding: 4px 14px; border-radius: 9999px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em;">
        ${isSubscription ? '⭐ Formule Abonnement Récurrent' : 'Prestation Ponctuelle'}
      </span>
    </div>
    <h2 style="color: #edba54; margin: 4px 0 0 0; text-transform: uppercase; font-size: 20px;">
      ${isSubscription ? 'NOUVELLE DEMANDE D\'ABONNEMENT' : 'RESERVATION'}
    </h2>
    <h3 style="color: #64748b; margin: 4px 0 0 0; font-size: 13px; font-weight: normal;">
      SERVICES POUR ${isEntreprise ? 'ENTREPRISE' : 'PARTICULIER'}
    </h3>
  </div>

  ${isSubscription ? `
  <div style="margin-bottom: 20px; background-color: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 16px;">
    <h3 style="color: #166534; margin: 0 0 12px 0; font-size: 15px; border-bottom: 1px solid #bbf7d0; padding-bottom: 8px;">
      📅 Configuration de l'Abonnement
    </h3>
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 5px 0; color: #166534; width: 42%;"><strong>Fréquence choisie :</strong></td>
        <td style="padding: 5px 0; color: #0f172a; font-weight: bold;">${escapeText(data.frequencyLabel || data.subFrequency || frequency)}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #166534;"><strong>Date 1ère intervention :</strong></td>
        <td style="padding: 5px 0; color: #0f172a; font-weight: bold;">${escapeText(formattedDateWithDay)}</td>
      </tr>
      ${Array.isArray(data.jours_passage) && data.jours_passage.length > 0 ? `
      <tr>
        <td style="padding: 5px 0; color: #166534; vertical-align: top;"><strong>${(data.subFrequency || data.frequence || data.frequencyLabel || '').toLowerCase().includes('mois') ? 'Planning des interventions :' : 'Planning hebdomadaire :'}</strong></td>
        <td style="padding: 5px 0; color: #0f172a;">
          <table style="width: 100%; border-collapse: collapse; background: #ffffff; border: 1px solid #dcfce7; border-radius: 6px; margin-top: 4px;">
            ${data.jours_passage.map((j: any) => `
              <tr style="border-bottom: 1px solid #f0fdf4;">
                <td style="padding: 6px 10px; font-weight: bold; color: #15803d; text-transform: capitalize; width: 35%;">${escapeText(j.jour)}</td>
                <td style="padding: 6px 10px; color: #334155;">De <strong>${escapeText(j.heure_debut || '-')}</strong> à <strong>${escapeText(j.heure_fin || '-')}</strong></td>
              </tr>
            `).join('')}
          </table>
        </td>
      </tr>
      ` : ""}
      ${isEntreprise ? `
        ${data.discountAmount > 0 ? `
        <tr>
          <td style="padding: 5px 0; color: #166534;"><strong>Remise abonnement :</strong></td>
          <td style="padding: 5px 0; color: #15803d; font-weight: bold;">
            -${escapeText(data.discountAmount)} MAD HT (-${escapeText(data.discountRate)}%)
          </td>
        </tr>
        ` : ""}
        ${data.prorata_actif ? `
        <tr style="border-top: 1px dashed #86efac;">
          <td style="padding: 8px 0 3px 0; color: #92400e;"><strong>Prorata 1er mois :</strong></td>
          <td style="padding: 8px 0 3px 0; color: #92400e; font-weight: bold;">
            ${escapeText(data.totalHT || data.montant_prorata)} MAD HT (${escapeText(data.totalTTC || Math.round((data.montant_prorata || 0) * 1.20))} MAD TTC)
            <span style="font-weight: normal; font-size: 12px; display: block; color: #78350f;">
              (${escapeText(data.nb_passages_mois_1)} passage(s) restant(s) sur ${escapeText(data.nb_passages_theoriques)} ce mois)
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #166534;"><strong>Tarif mensuel dès le 2ᵉ mois :</strong></td>
          <td style="padding: 3px 0; color: #15803d; font-weight: bold;">
            ${escapeText(data.tarif_mensuel_standard_ht || data.tarif_mensuel_standard)} MAD HT / mois (${escapeText(data.tarif_mensuel_standard_ttc || Math.round((data.tarif_mensuel_standard || 0) * 1.20))} MAD TTC / mois)
          </td>
        </tr>
        ` : `
        <tr style="border-top: 1px dashed #86efac;">
          <td style="padding: 8px 0 3px 0; color: #166534;"><strong>Tarif mensuel standard :</strong></td>
          <td style="padding: 8px 0 3px 0; color: #15803d; font-weight: bold;">
            ${escapeText(data.totalHT || data.tarif_mensuel_standard || price)} MAD HT / mois (${escapeText(data.totalTTC || (typeof price === 'number' ? `${price} MAD` : price))} MAD TTC / mois)
          </td>
        </tr>
        `}
      ` : `
        ${data.prorata_actif ? `
        <tr style="border-top: 1px dashed #86efac;">
          <td style="padding: 8px 0 3px 0; color: #92400e;"><strong>Prorata 1er mois :</strong></td>
          <td style="padding: 8px 0 3px 0; color: #92400e; font-weight: bold;">
            ${escapeText(data.montant_prorata || price)} MAD <span style="font-weight: normal; font-size: 12px;">(${escapeText(data.nb_passages_mois_1)} passage(s) restant(s) sur ${escapeText(data.nb_passages_theoriques)} ce mois)</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #166534;"><strong>Tarif mensuel dès le 2ᵉ mois :</strong></td>
          <td style="padding: 3px 0; color: #15803d; font-weight: bold;">
            ${data.tarif_mensuel_standard ? `${escapeText(data.tarif_mensuel_standard)} MAD / mois` : '-'}
          </td>
        </tr>
        ` : `
        <tr style="border-top: 1px dashed #86efac;">
          <td style="padding: 8px 0 3px 0; color: #166534;"><strong>Tarif mensuel standard :</strong></td>
          <td style="padding: 8px 0 3px 0; color: #15803d; font-weight: bold;">
            ${escapeText(typeof price === 'number' ? `${price} MAD / mois` : price)}
          </td>
        </tr>
        `}
      `}
    </table>
  </div>
  ` : ""}

  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Informations Client</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Nom:</strong></td><td>${escapeText(client_name)}</td></tr>
      <tr><td style="padding: 5px 0;"><strong>Téléphone:</strong></td><td>${escapeText(data.phoneNumber)}</td></tr>
      ${data.whatsappNumber ? `<tr><td style="padding: 5px 0;"><strong>WhatsApp:</strong></td><td>${escapeText(data.whatsappNumber)}</td></tr>` : ""}
      ${data.email ? `<tr><td style="padding: 5px 0;"><strong>Email:</strong></td><td>${escapeText(data.email)}</td></tr>` : ""}
      ${isEntreprise && data.entityName ? `<tr><td style="padding: 5px 0;"><strong>Entreprise:</strong></td><td>${escapeText(data.entityName)}</td></tr>` : ""}
      ${isEntreprise && data.contactPerson && data.contactPerson !== client_name ? `<tr><td style="padding: 5px 0;"><strong>Contact person:</strong></td><td>${escapeText(data.contactPerson)}</td></tr>` : ""}
      ${!isEntreprise && individual_name && individual_name !== client_name ? `<tr><td style="padding: 5px 0;"><strong>Nom:</strong></td><td>${escapeText(individual_name)}</td></tr>` : ""}
    </table>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Détails de la Prestation</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 5px 0; width: 40%;"><strong>Service:</strong></td><td>${escapeText(serviceName)}</td></tr>
      ${serviceName.toLowerCase() === "ménage airbnb" ? `
        <tr><td style="padding: 5px 0; width: 40%;"><strong>Nombre de biens:</strong></td><td>${escapeText(data.nombre_biens || "-")}</td></tr>
        <tr><td style="padding: 5px 0; width: 40%;"><strong>Logements concernés:</strong></td><td>${escapeText(data.types_logement || "-")}</td></tr>
        <tr><td style="padding: 5px 0; width: 40%;"><strong>Services d'intérêt:</strong></td><td>${escapeText(data.services_interet || "-")}</td></tr>
        <tr><td style="padding: 5px 0; width: 40%;"><strong>Moment de rappel:</strong></td><td>${escapeText(data.moment_rappel || "-")}</td></tr>
      ` : ""}
      ${data.serviceType ? `<tr><td style="padding: 5px 0;"><strong>Offre:</strong></td><td style="text-transform: capitalize;">${escapeText(data.serviceType)}</td></tr>` : ""}
      ${data.structureType ? `<tr><td style="padding: 5px 0;"><strong>Structure:</strong></td><td style="text-transform: capitalize;">${escapeText(data.structureType)}</td></tr>` : ""}
      ${data.propertyType && serviceName.toLowerCase() !== "ménage airbnb" ? `<tr><td style="padding: 5px 0;"><strong>Type de bien:</strong></td><td style="text-transform: capitalize;">${escapeText(data.propertyType)}</td></tr>` : ""}
      ${data.sizeTier ? `<tr><td style="padding: 5px 0;"><strong>Type:</strong></td><td>${escapeText((() => {
        const sizeLabels: Record<string, string> = {
          studio: "Studio",
          "1chambre": "1 chambre",
          "2chambres": "2 chambres",
          "3chambres": "3 chambres",
          "4chambres": "4 chambres",
          villa: "Villa"
        };
        return sizeLabels[data.sizeTier] || data.sizeTier;
      })())}</td></tr>` : ""}
      ${!["nettoyage fin de chantier", "nettoyage fin de chantier (entreprise)", "ménage post-sinistre", "nettoyage d'urgence", "ménage airbnb"].includes(serviceName.toLowerCase()) ? `<tr><td style="padding: 5px 0;"><strong>Fréquence:</strong></td><td>${escapeText(frequency)}</td></tr>` : ""}
      ${data.recommendedDuration && data.recommendedDuration > 0 ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Durée recommandée:</strong></td><td>${escapeText(data.recommendedDuration)}h</td></tr>` : ""}
      ${data.duration && data.duration !== "-" ? `<tr><td style="padding: 5px 0;"><strong>Durée optée:</strong></td><td>${escapeText(data.duration)}h</td></tr>` : ""}
      ${data.numberOfPeople ? `<tr><td style="padding: 5px 0;"><strong>Intervenants:</strong></td><td>${escapeText(data.numberOfPeople)}</td></tr>` : ""}
      ${data.rooms ? `<tr><td style="padding: 5px 0;"><strong>Pièces:</strong></td><td style="text-transform: capitalize;">${escapeText((() => {
        const roomLabels: Record<string, string> = {
          cuisine: "Cuisine",
          suiteAvecBain: "Suite avec bain",
          suiteSansBain: "Suite sans bain",
          salleDeBain: "Salle de bain",
          chambre: "Chambre",
          salonMarocain: "Salon Marocain",
          salonEuropeen: "Salon Européen",
          toilettesLavabo: "Toilettes/Lavabo",
          rooftop: "Rooftop / Terrasse",
          escalier: "Escalier"
        };
        return Object.entries(data.rooms)
          .filter(([_, v]) => (v as number) > 0)
          .map(([k, v]) => `${v} ${roomLabels[k] || k}`)
          .join(", ");
      })())}</td></tr>` : ""}
      ${optionalServices.length > 0 ? `<tr><td style="padding: 5px 0;"><strong>Services optionnels:</strong></td><td>${optionalServices.map(escapeText).join(", ")}</td></tr>` : ""}
      ${surchargeLabel ? `<tr><td style="padding: 5px 0; color: #b45309;"><strong>Majoration horaire:</strong></td><td style="padding: 5px 0; color: #b45309; font-weight: bold;">${escapeText(surchargeLabel)}${surchargeAmount ? ` (+${escapeText(surchargeAmount)} MAD)` : ''}</td></tr>` : ""}
      ${data.frais_deplacement_total && data.frais_deplacement_total > 0 ? `<tr><td style="padding: 5px 0; color: #c2410c;"><strong>Frais de déplacement:</strong></td><td style="padding: 5px 0; color: #c2410c; font-weight: bold;">+${escapeText(data.frais_deplacement_total)} MAD (${escapeText(data.city || "Zone périphérique")}${data.frais_deplacement_unitaire ? ` : ${escapeText(data.frais_deplacement_unitaire)} MAD / passage` : ''})</td></tr>` : ""}
      ${formattedSurface ? `<tr><td style="padding: 5px 0;"><strong>Surface:</strong></td><td>${escapeText(formattedSurface)}</td></tr>` : ""}
      ${serviceName === "Ménage post-déménagement" ? `
        <tr><td style="padding: 5px 0;"><strong>État du logement:</strong></td><td>${escapeText(data.accommodationState || "-")}</td></tr>
        <tr><td style="padding: 5px 0;"><strong>Niveau de salissure:</strong></td><td>${escapeText(data.cleanlinessType || "-")}</td></tr>
      ` : natureLabel !== "-" ? `<tr><td style="padding: 5px 0;"><strong>Type/État:</strong></td><td>${escapeText(natureLabel)}</td></tr>` : ""}
      ${isGardeMalade ? `
        ${patientProfile ? `<tr><td style="padding: 5px 0;"><strong>Profil Patient:</strong></td><td>${escapeText(patientProfile)}</td></tr>` : ""}
        ${data.mobility ? `<tr><td style="padding: 5px 0;"><strong>Mobilité:</strong></td><td>${escapeText(data.mobility)}</td></tr>` : ""}
        ${data.healthIssues ? `<tr><td style="padding: 5px 0;"><strong>Pathologie:</strong></td><td><em>Renseignées — à consulter uniquement dans le back-office sécurisé (Loi 09-08)</em></td></tr>` : ""}
        ${data.numberOfDays ? `<tr><td style="padding: 5px 0;"><strong>Nombre de jours:</strong></td><td>${escapeText(data.numberOfDays)}</td></tr>` : ""}
      ` : ""}
      ${data.additionalInfo ? `<tr><td style="padding: 5px 0;"><strong>Infos supp.:</strong></td><td>${escapeText(data.additionalInfo)}</td></tr>` : ""}
    </table>
  </div>
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Lieu et Horaire</h3>
    <table style="width: 100%; border-collapse: collapse;">
      ${!isSubscription && formattedDateWithDay !== "-" ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Date :</strong></td><td>${escapeText(formattedDateWithDay)}</td></tr>` : ""}
      ${!isSubscription && scheduling_time ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Heure :</strong></td><td>${escapeText(scheduling_time)}</td></tr>` : ""}
      ${isSubscription && formattedDateWithDay !== "-" ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Démarrage :</strong></td><td>${escapeText(formattedDateWithDay)}</td></tr>` : ""}
      ${isGardeMalade && data.careLocation ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Lieu de garde:</strong></td><td>${escapeText(data.careLocation)}</td></tr>` : ""}
      ${isGardeMalade && data.careAddress ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Adresse de garde:</strong></td><td>${escapeText(data.careAddress)}</td></tr>` : ""}
      ${data.city ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Ville:</strong></td><td>${escapeText(data.city)}</td></tr>` : ""}
      ${data.neighborhood ? `<tr><td style="padding: 5px 0; width: 40%;"><strong>Adresse:</strong></td><td>${escapeText(data.neighborhood)}</td></tr>` : ""}
    </table>
  </div>
  ${combinedNotes ? `
  <div style="margin-bottom: 20px;">
    <h3 style="color: #175e5c; border-left: 4px solid #175e5c; padding-left: 10px; margin-bottom: 10px;">Notes et précisions</h3>
    <p style="background: #f9f9f9; padding: 10px; border-radius: 5px; margin: 0;">${escapeText(combinedNotes).replace(/\n/g, '<br>')}</p>
  </div>
  ` : ""}
  <div style="border-top: 2px solid #edba54; padding-top: 12px; margin-top: 20px;">
    ${isEntreprise && (data.totalHT !== undefined || typeof price === 'number') ? `
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-bottom: 8px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          ${isSubscription && data.discountAmount > 0 ? `
          <tr>
            <td style="padding: 4px 0; color: #166534; font-weight: bold;">Remise abonnement (${escapeText(data.discountRate)}%) :</td>
            <td style="padding: 4px 0; text-align: right; color: #166534; font-weight: bold;">-${escapeText(data.discountAmount)} MAD HT</td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 4px 0; color: #475569;">Total HT :</td>
            <td style="padding: 4px 0; text-align: right; color: #1e293b; font-weight: bold;">${escapeText(data.totalHT ?? (typeof price === 'number' ? Math.round(price / 1.2) : price))} MAD</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #475569;">TVA (20%) :</td>
            <td style="padding: 4px 0; text-align: right; color: #1e293b; font-weight: bold;">${escapeText(data.tvaAmount ?? (typeof price === 'number' ? (price - Math.round(price / 1.2)) : "20%"))} MAD</td>
          </tr>
          <tr style="border-top: 1.5px solid #cbd5e1;">
            <td style="padding: 8px 0 4px 0; color: #0f172a; font-size: 15px; font-weight: bold;">
              ${isSubscription ? (data.prorata_actif ? "Total 1er mois TTC :" : "Total Mensuel TTC :") : "Total TTC :"}
            </td>
            <td style="padding: 8px 0 4px 0; text-align: right; color: #edba54; font-size: 20px; font-weight: bold;">
              ${escapeText(data.totalTTC ?? (typeof price === 'number' ? `${price} MAD` : price))} ${typeof (data.totalTTC ?? price) === 'number' ? 'MAD' : ''}
            </td>
          </tr>
        </table>
        ${isSubscription && data.prorata_actif && (data.tarif_mensuel_standard_ttc || data.tarif_mensuel_standard) ? `
          <div style="font-size: 12px; color: #64748b; margin-top: 6px; text-align: right;">
            Dès le 2ᵉ mois : <strong style="color: #0f172a;">${escapeText(data.tarif_mensuel_standard_ttc || Math.round(data.tarif_mensuel_standard * 1.20))} MAD TTC / mois</strong> (${escapeText(data.tarif_mensuel_standard_ht || data.tarif_mensuel_standard)} MAD HT)
          </div>
        ` : ""}
      </div>
    ` : isSubscription ? `
      <div style="text-align: right;">
        <div style="font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: bold; margin-bottom: 4px;">
          ${data.prorata_actif ? "Montant 1er mois (Calcul Prorata)" : "Tarif Mensuel Abonnement"}
        </div>
        <h3 style="margin: 0; font-size: 22px; color: #175e5c;">
          <span style="color: #edba54;">${escapeText(typeof price === "number" ? `${price} MAD` : price)}</span>
        </h3>
        ${data.prorata_actif && data.tarif_mensuel_standard ? `
          <div style="font-size: 13px; color: #64748b; margin-top: 4px;">
            Tarif mensuel régulier dès le 2ᵉ mois : <strong style="color: #0f172a;">${escapeText(data.tarif_mensuel_standard)} MAD / mois</strong>
          </div>
        ` : ""}
      </div>
    ` : `
      <div style="text-align: right;">
        ${surchargeLabel && surchargeAmount && basePrice ? `
          <div style="font-size: 13px; color: #64748b; margin-bottom: 4px;">
            Tarif base (${data.duration ? `${escapeText(data.duration)}h` : ''}${data.numberOfPeople ? ` × ${escapeText(data.numberOfPeople)} pers.` : ''}) : <strong style="color: #334155;">${escapeText(basePrice)} MAD</strong>
          </div>
          <div style="font-size: 13px; color: #b45309; margin-bottom: 6px;">
            ${escapeText(surchargeLabel)} : <strong style="color: #b45309;">+${escapeText(surchargeAmount)} MAD</strong>
          </div>
        ` : ""}
        <h3 style="margin: 0;">${typeof price === "string" && price.toLowerCase().includes("rappel") ? "Type de demande:" : "Total Estimé:"} <span style="color: #edba54;">${escapeText(typeof price === "number" ? `${price} MAD` : price)}</span></h3>
      </div>
    `}
  </div>
</div>
        `,
      });

      if (emailResult.error) {
        console.error("Resend error:", emailResult.error);
      } else {
        emailSent = true;
        resData = emailResult.data;
      }
    } catch (emailErr) {
      console.error("Email sending exception:", emailErr);
    }

    if (process.env.D360_API_KEY) {
      try {
        const formattedDate = formattedDateWithDay;
        const formattedHour = scheduling_time || "-";
        
        let clientPriceWa = typeof price === "number" ? `${price} MAD` : String(price);
        let agencyPriceWa = clientPriceWa;

        if (isEntreprise && (data.totalHT !== undefined || data.totalTTC !== undefined)) {
          const ht = data.totalHT ?? (typeof price === 'number' ? Math.round(price / 1.2) : price);
          const ttc = data.totalTTC ?? (typeof price === 'number' ? price : `${price} TTC`);
          if (isSubscription) {
            if (data.prorata_actif) {
              clientPriceWa = `${ttc} MAD TTC (1er mois prorata) [${ht} MAD HT + TVA 20%]`;
              agencyPriceWa = `${ttc} MAD TTC (1er mois prorata) [${ht} MAD HT + TVA 20%]`;
            } else {
              clientPriceWa = `${ttc} MAD TTC/mois (${ht} MAD HT + TVA 20%)`;
              agencyPriceWa = `${ttc} MAD TTC/mois (${ht} MAD HT + TVA 20%)`;
            }
          } else {
            clientPriceWa = `${ttc} MAD TTC (${ht} MAD HT + TVA 20%)`;
            agencyPriceWa = `${ttc} MAD TTC (${ht} MAD HT + TVA 20%)`;
          }
        }

        const waPromises = [];

        // 1. To Client
        if (data.phoneNumber) {
          const waDuration = data.duration && data.duration !== "-" 
            ? `${data.duration} ${Number(data.duration) > 1 ? 'heures' : 'heure'}` 
            : "-";
          const waPeople = data.numberOfPeople ? String(data.numberOfPeople) : "-";
          const waOptionalServices = optionalServices.length > 0 ? optionalServices.join(", ") : "Aucun";

          waPromises.push(
            sendAutomatedWhatsAppMessage(
              data.phoneNumber,
              "confirmation_reservation",
              [
                client_name,
                serviceName,
                frequency,
                waDuration,
                waPeople,
                formattedDate,
                formattedHour,
                waOptionalServices,
                clientPriceWa
              ]
            ).catch(err => console.error("Client WA Error:", err))
          );
        }

        // 2. To Agency
        STAFF_WHATSAPP_NUMBERS.forEach(number => {
          waPromises.push(
            sendAutomatedWhatsAppMessage(
              number,
              "notification_interne",
              [
                client_name,
                data.phoneNumber || "-",
                serviceName,
                `${formattedDate} à ${formattedHour}`,
                data.city || data.neighborhood || "Non précisé",
                agencyPriceWa
              ]
            ).catch(err => console.error(`Agency WA Error (${number}):`, err))
          );
        });

        await Promise.all(waPromises);
      } catch (waErr) {
        console.error("WhatsApp notification error:", waErr);
      }
    }

    // Return success if AT LEAST the API creation worked OR the email was sent
    // But return boolean success based on API success mainly for back-office tracking
    return { 
      success: apiSuccess, 
      apiSuccess, 
      emailSent,
      data: resData,
      error: apiSuccess ? null : "Failed to record demand in back-office" 
    };
  } catch (err) {
    console.error("Action error:", err);
    return { success: false, error: "Une erreur est survenue lors de l'enregistrement de la réservation." };
  }
}

const ALLOWED_WA_TEMPLATES = new Set([
  "confirmation_reservation",
  "notification_interne",
]);

async function sendAutomatedWhatsAppMessage(
  targetNumber: string,
  templateName: string,
  variables: string[]
) {
  if (!ALLOWED_WA_TEMPLATES.has(templateName)) {
    return { success: false, error: "Template WhatsApp non autorisé" };
  }
  const API_KEY = process.env.D360_API_KEY;

  if (!API_KEY) {
    console.error("D360_API_KEY missing in .env");
    return { success: false, error: "Configuration manquante" };
  }

  try {
    const formattedNumber = targetNumber.replace(/\+/g, "").replace(/\s/g, "");

    const response = await fetch(
      `https://waba-v2.360dialog.io/messages`,
      {
        method: "POST",
        headers: {
          "D360-API-KEY": API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: formattedNumber,
          type: "template",
          template: {
            name: templateName,
            language: {
              code: "fr"
            },
            components: [
              {
                type: "body",
                parameters: variables.map(v => ({
                  type: "text",
                  text: String(v)
                }))
              }
            ]
          }
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("WhatsApp 360dialog API Error:", result);
      return { success: false, error: "Erreur API WhatsApp" };
    }

    return { success: true, data: result };
  } catch (error) {
    console.error("WhatsApp Action Error:", error);
    return { success: false, error: "Erreur d'envoi WhatsApp" };
  }
}
