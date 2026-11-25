"use client";

import React from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer, type AudienceType } from "@/lib/v32-utils";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

interface MobileStickyBarProps {
  audience: AudienceType;
  onOpenB2BModal: (service?: string) => void;
}

export default function MobileStickyBar({
  audience,
  onOpenB2BModal,
}: MobileStickyBarProps) {
  const { config } = useSiteConfig();

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;

  const isPro = audience === "pro";
  const waMessage = isPro
    ? "Bonjour Agence Ménage, je souhaite étudier une prestation pour mon entreprise."
    : "Bonjour Agence Ménage, je souhaite des informations pour un ménage à domicile.";
  const waHref = createWhatsAppLink(waNumber, waMessage);

  return (
    <div
      role="region"
      aria-label="Actions rapides"
      className="font-v32 flex md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/[0.97] border-t border-[#dbe9e2] shadow-[0_-4px_23px_rgba(9,45,32,0.11)] gap-[7px] px-[10px] pt-[7px] pb-[calc(8px+env(safe-area-inset-bottom))]"
    >
      <a
        href={primaryPhoneHref}
        onClick={() =>
          pushDataLayer({
            event: "phone_click",
            phone_location: "barre_mobile",
            phone_number: primaryPhone,
          })
        }
        className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[42px] py-[9px] px-[4px] rounded-[10px] font-extrabold text-[11px] sm:text-[12px] bg-white text-[#006658] border border-[#98cdc1] whitespace-nowrap"
      >
        <PhoneIcon className="w-[15px] h-[15px] shrink-0" />
        <span>Appeler</span>
      </a>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          pushDataLayer({
            event: "whatsapp_click",
            location: "barre_mobile",
            audience,
          })
        }
        className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[42px] py-[9px] px-[4px] rounded-[10px] font-extrabold text-[11px] sm:text-[12px] bg-[#1fa855] text-white shadow-[0_7px_15px_rgba(31,168,85,0.13)] whitespace-nowrap"
      >
        <WhatsAppIcon className="w-[15px] h-[15px] shrink-0" />
        <span>WhatsApp</span>
      </a>

      {isPro ? (
        <button
          type="button"
          onClick={() => onOpenB2BModal("Entretien de bureaux")}
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[42px] py-[9px] px-[4px] rounded-[10px] font-extrabold text-[11px] sm:text-[12px] bg-[#007d6d] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] whitespace-nowrap cursor-pointer"
        >
          Devis pro
        </button>
      ) : (
        <Link
          href="/services/particulier/menage-standard"
          onClick={() =>
            pushDataLayer({
              event: "booking_start_click",
              location: "barre_mobile",
            })
          }
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-[4px] min-h-[42px] py-[9px] px-[4px] rounded-[10px] font-extrabold text-[11px] sm:text-[12px] bg-[#007d6d] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] whitespace-nowrap"
        >
          Réserver
        </Link>
      )}
    </div>
  );
}
