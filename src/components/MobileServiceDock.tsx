"use client";

import React from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";
import type { AudienceType } from "@/lib/v32-utils";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

export type MobileDockMode = "commercial" | "contact" | "recruitment";

export interface MobileServiceDockProps {
  mode?: MobileDockMode;
  audience?: AudienceType;
  ariaLabel?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  waMessage?: string;
  bookingService?: string;
}

export default function MobileServiceDock({
  mode = "commercial",
  audience = "part",
  ariaLabel,
  ctaLabel,
  ctaHref = "/services/particulier/menage-standard",
  onCtaClick,
  waMessage,
  bookingService = "menage-standard",
}: MobileServiceDockProps) {
  const { config } = useSiteConfig();

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;

  const isPro = audience === "pro";
  const defaultWaText = isPro
    ? "Bonjour Agence Ménage, je souhaite étudier une prestation pour mon entreprise."
    : "Bonjour Agence Ménage, je souhaite des informations pour un ménage à domicile.";
  const waHref = createWhatsAppLink(waNumber, waMessage || defaultWaText);

  const resolvedCtaLabel = ctaLabel || (isPro ? "Devis pro" : "Réserver");

  if (mode === "recruitment") {
    return (
      <div
        role="region"
        aria-label={ariaLabel || "Action recrutement"}
        className="font-v32 flex min-[1051px]:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/[0.97] border-t border-[#dbe9e2] shadow-[0_-4px_23px_rgba(9,45,32,0.11)] gap-[7px] px-[10px] pt-[7px] pb-[calc(8px+env(safe-area-inset-bottom))]"
      >
        {onCtaClick ? (
          <button
            type="button"
            onClick={onCtaClick}
            className="flex-1 inline-flex items-center justify-center gap-[6px] min-h-[44px] py-[10px] px-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#006B5D] hover:bg-[#00594d] active:bg-[#004f44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B5D] !text-white shadow-[0_7px_15px_rgba(0,107,93,0.14)] cursor-pointer transition-colors"
          >
            {ctaLabel || "Postuler"}
          </button>
        ) : (
          <a
            href="#candidature"
            className="flex-1 inline-flex items-center justify-center gap-[6px] min-h-[44px] py-[10px] px-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#006B5D] hover:bg-[#00594d] active:bg-[#004f44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B5D] !text-white shadow-[0_7px_15px_rgba(0,107,93,0.14)] transition-colors"
          >
            {ctaLabel || "Postuler"}
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Actions rapides"
      className="font-v32 flex min-[1051px]:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/[0.97] border-t border-[#dbe9e2] shadow-[0_-4px_23px_rgba(9,45,32,0.11)] gap-[7px] px-[10px] pt-[7px] pb-[calc(8px+env(safe-area-inset-bottom))]"
    >
      <a
        href={primaryPhoneHref}
        onClick={() => trackPhoneClick("dock_mobile")}
        className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[44px] py-[9px] px-[6px] rounded-[10px] font-extrabold text-[12px] bg-white hover:bg-[#f2faf7] active:bg-[#e5f5ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006658] !text-[#006658] border border-[#98cdc1] whitespace-nowrap transition-colors"
      >
        <PhoneIcon className="w-[15px] h-[15px] shrink-0" />
        <span>Appeler</span>
      </a>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsappClick("dock_mobile", isPro ? "entreprise" : "particulier")}
        className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[44px] py-[9px] px-[6px] rounded-[10px] font-extrabold text-[12px] bg-[#157A3F] hover:bg-[#116433] active:bg-[#0e542a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#157A3F] !text-white shadow-[0_7px_15px_rgba(21,122,63,0.16)] whitespace-nowrap transition-colors"
      >
        <WhatsAppIcon className="w-[15px] h-[15px] shrink-0" />
        <span>WhatsApp</span>
      </a>

      {mode === "commercial" &&
        (onCtaClick ? (
          <button
            type="button"
            onClick={() => {
              trackBookingStart(bookingService, audience);
              onCtaClick();
            }}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[44px] py-[9px] px-[6px] rounded-[10px] font-extrabold text-[12px] bg-[#006B5D] hover:bg-[#00594d] active:bg-[#004f44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B5D] !text-white shadow-[0_7px_15px_rgba(0,107,93,0.14)] whitespace-nowrap cursor-pointer transition-colors"
          >
            {resolvedCtaLabel}
          </button>
        ) : (
          <Link
            href={ctaHref}
            onClick={() => trackBookingStart(bookingService, audience)}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[44px] py-[9px] px-[6px] rounded-[10px] font-extrabold text-[12px] bg-[#006B5D] hover:bg-[#00594d] active:bg-[#004f44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B5D] !text-white shadow-[0_7px_15px_rgba(0,107,93,0.14)] whitespace-nowrap transition-colors"
          >
            {resolvedCtaLabel}
          </Link>
        ))}
    </div>
  );
}
