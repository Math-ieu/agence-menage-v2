"use client";

import React, { useEffect, useRef, useState } from "react";
import { getAttributionPayload } from "@/lib/attribution";
import { trackCommercialLead } from "@/lib/analytics";
import { sendB2BQuoteEmail, type B2BAttribution } from "@/app/actions";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer } from "@/lib/v32-utils";

const B2B_SERVICE_OPTIONS = [
  "Entretien de bureaux",
  "Gestion RH",
  "Gestion intégrale 360°",
  "Fin de chantier entreprises",
  "Visite technique",
] as const;

type B2BServiceOption = (typeof B2B_SERVICE_OPTIONS)[number];

function normalizeServiceOption(raw?: string): B2BServiceOption {
  const lower = (raw || "").toLowerCase();
  if (lower.includes("360")) return "Gestion intégrale 360°";
  if (lower.includes("rh")) return "Gestion RH";
  if (lower.includes("chantier")) return "Fin de chantier entreprises";
  if (lower.includes("visite")) return "Visite technique";
  return "Entretien de bureaux";
}

interface B2BQuoteModalProps {
  open: boolean;
  initialService?: string;
  onClose: () => void;
}

export default function B2BQuoteModal({
  open,
  initialService,
  onClose,
}: B2BQuoteModalProps) {
  const { config } = useSiteConfig();
  const [entityName, setEntityName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [city, setCity] = useState("");
  const [service, setService] = useState<B2BServiceOption>(
    normalizeServiceOption(initialService)
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const inFlightRef = useRef(false);
  const prevOpenRef = useRef(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Reset form state ONLY on open transition (false -> true), never when `submitted` changes while open
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setService(normalizeServiceOption(initialService));
      setErrorMsg("");
      setSubmitted(false);
      setEntityName("");
      setPhoneNumber("");
      setCity("");
      setNotes("");
    }
    prevOpenRef.current = open;
  }, [open, initialService]);

  // Body scroll lock, initial focus, and Escape close while modal is open
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => {
      firstInputRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waHref = createWhatsAppLink(
    waNumber,
    `Bonjour Agence Ménage, je souhaite étudier un projet entreprise (${service}).`
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const cleanEntity = entityName.trim();
    const cleanPhone = phoneNumber.trim();
    const cleanCity = city.trim();
    const cleanNotes = notes.trim();

    if (!cleanEntity || !cleanPhone || !cleanCity) {
      setErrorMsg(
        "Merci de renseigner votre nom / entreprise, votre téléphone et votre ville ou site."
      );
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const attr = getAttributionPayload();
      const attribution: B2BAttribution = {
        landing_url: attr.landing_url || `${window.location.pathname}${window.location.search}`,
        referrer: attr.referrer || undefined,
        utm_source: attr.utm_source || undefined,
        utm_medium: attr.utm_medium || undefined,
        utm_campaign: attr.utm_campaign || undefined,
        utm_content: attr.utm_content || undefined,
        utm_term: attr.utm_term || undefined,
        gclid: attr.gclid || undefined,
        gbraid: attr.gbraid || undefined,
        wbraid: attr.wbraid || undefined,
        fbclid: attr.fbclid || undefined,
        marketing_attribution: attr as unknown as Record<string, unknown>,
      };

      const result = await sendB2BQuoteEmail({
        entityName: cleanEntity,
        phoneNumber: cleanPhone,
        city: cleanCity,
        service,
        notes: cleanNotes,
        attribution,
      });

      if (result && result.success === true && result.leadId != null) {
        setSubmitted(true);
        trackCommercialLead({
          transactionId: `lead_${result.leadId}`,
          segment: "entreprise",
          service,
          city: cleanCity,
          isCommercial: true,
        });
      } else {
        setErrorMsg(
          "Une erreur est survenue lors de l'enregistrement de votre demande. Veuillez réessayer ou nous contacter directement par téléphone / WhatsApp."
        );
      }
    } catch {
      setErrorMsg(
        "Impossible de joindre le serveur pour le moment. Vos informations sont conservées : vous pouvez réessayer ou nous joindre directement par téléphone."
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="b2b-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="font-v32 fixed inset-0 bg-[#092c27]/60 backdrop-blur-[2px] z-[1000] flex items-center justify-center p-[18px]"
    >
      <div className="relative bg-white rounded-[21px] w-[min(96vw,520px)] max-h-[92vh] overflow-y-auto shadow-[0_35px_75px_rgba(7,28,26,0.4)] p-[26px_18px] sm:p-[30px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-[18px] top-[15px] border-0 bg-[#ecf3ee] hover:bg-[#dcebe2] w-[35px] h-[35px] rounded-full text-[20px] text-[#153d38] grid place-items-center cursor-pointer transition-colors"
        >
          ×
        </button>

        {!submitted ? (
          <>
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
              SOLUTIONS ENTREPRISES
            </span>
            <h2
              id="b2b-modal-title"
              className="text-[24px] sm:text-[25px] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.15] mt-[8px] mb-[8px]"
            >
              Parlons de votre besoin.
            </h2>
            <p className="text-[13px] text-[#648079] leading-[1.55] mt-0 mb-[18px]">
              Un account manager dédié vous recontacte rapidement pour préciser vos surfaces, vos horaires et organiser une visite technique si nécessaire.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[11px]">
                <div className="flex flex-col gap-[5px]">
                  <label
                    htmlFor="b2b-entity"
                    className="font-extrabold text-[11px] text-[#153d38]"
                  >
                    Nom / entreprise *
                  </label>
                  <input
                    ref={firstInputRef}
                    id="b2b-entity"
                    name="entityName"
                    type="text"
                    required
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    placeholder="Votre société ou nom"
                    disabled={submitting}
                    className="p-[12px] border border-[#cdded5] rounded-[9px] text-[13px] text-[#153d38] w-full min-h-[43px] bg-white focus:border-[#007d6d] focus:outline-none focus:ring-2 focus:ring-[#8cdaca]/60"
                  />
                </div>

                <div className="flex flex-col gap-[5px]">
                  <label
                    htmlFor="b2b-phone"
                    className="font-extrabold text-[11px] text-[#153d38]"
                  >
                    Téléphone *
                  </label>
                  <input
                    id="b2b-phone"
                    name="phoneNumber"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+212 6 ..."
                    disabled={submitting}
                    className="p-[12px] border border-[#cdded5] rounded-[9px] text-[13px] text-[#153d38] w-full min-h-[43px] bg-white focus:border-[#007d6d] focus:outline-none focus:ring-2 focus:ring-[#8cdaca]/60"
                  />
                </div>

                <div className="flex flex-col gap-[5px]">
                  <label
                    htmlFor="b2b-city"
                    className="font-extrabold text-[11px] text-[#153d38]"
                  >
                    Ville / sites *
                  </label>
                  <input
                    id="b2b-city"
                    name="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Casablanca, Rabat, Marrakech..."
                    disabled={submitting}
                    className="p-[12px] border border-[#cdded5] rounded-[9px] text-[13px] text-[#153d38] w-full min-h-[43px] bg-white focus:border-[#007d6d] focus:outline-none focus:ring-2 focus:ring-[#8cdaca]/60"
                  />
                </div>

                <div className="flex flex-col gap-[5px]">
                  <label
                    htmlFor="b2b-service"
                    className="font-extrabold text-[11px] text-[#153d38]"
                  >
                    Service souhaité
                  </label>
                  <select
                    id="b2b-service"
                    name="service"
                    value={service}
                    onChange={(e) =>
                      setService(e.target.value as B2BServiceOption)
                    }
                    disabled={submitting}
                    className="p-[12px] border border-[#cdded5] rounded-[9px] text-[13px] text-[#153d38] w-full min-h-[43px] bg-white focus:border-[#007d6d] focus:outline-none focus:ring-2 focus:ring-[#8cdaca]/60"
                  >
                    {B2B_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-[5px] sm:col-span-2">
                  <label
                    htmlFor="b2b-notes"
                    className="font-extrabold text-[11px] text-[#153d38]"
                  >
                    Précision utile (facultatif)
                  </label>
                  <textarea
                    id="b2b-notes"
                    name="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Surfaces, horaires, effectif, date de début..."
                    disabled={submitting}
                    className="p-[12px] border border-[#cdded5] rounded-[9px] text-[13px] text-[#153d38] w-full bg-white focus:border-[#007d6d] focus:outline-none focus:ring-2 focus:ring-[#8cdaca]/60"
                  />
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-[12px] p-[12px] rounded-[9px] bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-[12px] leading-[1.5]"
                >
                  <p className="m-0 font-semibold">{errorMsg}</p>
                  <p className="mt-[6px] mb-0">
                    Contact direct :{" "}
                    <a
                      href={primaryPhoneHref}
                      className="font-extrabold underline"
                    >
                      {primaryPhone}
                    </a>{" "}
                    ou{" "}
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold underline"
                    >
                      WhatsApp
                    </a>
                    .
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-[15px] w-full inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#007d6d] hover:bg-[#006658] disabled:opacity-65 disabled:cursor-not-allowed text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] transition-all cursor-pointer"
              >
                {submitting
                  ? "Envoi de votre demande..."
                  : "Envoyer ma demande de devis →"}
              </button>

              <p className="text-[11.5px] text-[#648079] mt-[10px] mb-0 text-center">
                Devis gratuit et sans engagement · Réponse rapide par notre équipe entreprises.
              </p>
            </form>
          </>
        ) : (
          <div className="py-[8px]">
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
              DEMANDE ENREGISTRÉE
            </span>
            <h2
              id="b2b-modal-title"
              className="text-[24px] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.15] mt-[8px] mb-[12px]"
            >
              Merci, votre demande a bien été transmise.
            </h2>
            <div className="text-[13px] text-[#006658] p-[14px] bg-[#e9f7f1] border border-[#b8e0d0] rounded-[11px] leading-[1.6]">
              Un conseiller entreprises Agence Ménage prendra contact avec vous rapidement pour étudier votre besoin (<strong>{service}</strong> — {city}) et planifier, si nécessaire, une visite technique sur site.
            </div>
            <div className="flex flex-col sm:flex-row gap-[10px] mt-[18px]">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center min-h-[46px] px-[18px] py-[10px] rounded-[10px] font-extrabold text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white cursor-pointer"
              >
                Revenir à l&apos;accueil
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center min-h-[46px] px-[18px] py-[10px] rounded-[10px] font-extrabold text-[13px] bg-white text-[#137a3e] border border-[#9fd9b5] hover:bg-[#f4fbf7]"
              >
                Écrire sur WhatsApp ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
