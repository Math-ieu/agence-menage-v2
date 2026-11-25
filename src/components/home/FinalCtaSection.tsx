"use client";

import React from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer } from "@/lib/v32-utils";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

interface FinalCtaSectionProps {
  onOpenB2BModal: (service?: string) => void;
}

export default function FinalCtaSection({
  onOpenB2BModal,
}: FinalCtaSectionProps) {
  const { config } = useSiteConfig();

  const phone1 = config.phone_mobile_1 || "06 64 22 67 90";
  const phone1Href = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const phone2 = config.phone_mobile_2 || "06 64 33 14 63";
  const phoneFixe = config.phone_fixe || "05 22 20 02 39";
  const phoneFixeHref = `tel:${config.phone_fixe_intl || "+212522200239"}`;

  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waQuestionHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question."
  );
  const waReserveHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je souhaite réserver un ménage à domicile."
  );

  return (
    <section
      className="py-[47px] md:py-[70px]"
      style={{
        background: "linear-gradient(140deg, #d7f1e6, #eff9f3 60%, #f7eee1)",
      }}
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px] grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-[20px] items-center">
        <div>
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            ON S&apos;OCCUPE DE TOUT
          </span>
          <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] max-w-[650px] mt-[8px] mb-[10px]">
            Prêt à confier votre ménage à une vraie équipe ?
          </h2>
          <p className="text-[14px] text-[#597a70] leading-[1.6] m-0">
            Réservez en ligne en 2 minutes, écrivez-nous sur WhatsApp, ou demandez un devis pour vos locaux.
          </p>

          <div className="mt-[12px] text-[13px] text-[#4f7068] flex flex-wrap items-center gap-x-[6px] gap-y-[4px]">
            <PhoneIcon className="w-[16px] h-[16px] text-[#153d38] inline-block shrink-0" />
            <a
              href={phone1Href}
              onClick={() =>
                pushDataLayer({
                  event: "phone_click",
                  phone_location: "final_cta",
                  phone_number: phone1,
                })
              }
              className="font-extrabold text-[#153d38] hover:text-[#007d6d] transition-colors"
            >
              {phone1}
            </a>
            <span aria-hidden="true">·</span>
            <span>
              WhatsApp{" "}
              <a
                href={waQuestionHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  pushDataLayer({
                    event: "whatsapp_click",
                    location: "final_cta_phone",
                  })
                }
                className="font-extrabold text-[#153d38] hover:text-[#007d6d] transition-colors"
              >
                {phone2}
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Fixe{" "}
              <a
                href={phoneFixeHref}
                onClick={() =>
                  pushDataLayer({
                    event: "phone_click",
                    phone_location: "final_cta_fixe",
                    phone_number: phoneFixe,
                  })
                }
                className="font-extrabold text-[#153d38] hover:text-[#007d6d] transition-colors"
              >
                {phoneFixe}
              </a>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-[8px] sm:gap-[10px] flex-wrap">
          <Link
            href="/services/particulier/menage-standard"
            onClick={() =>
              pushDataLayer({
                event: "booking_start_click",
                location: "final_cta",
              })
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
          >
            Réserver mon ménage →
          </Link>

          <a
            href={waReserveHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              pushDataLayer({
                event: "whatsapp_click",
                location: "final_cta",
              })
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-[10px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#1fa855] hover:bg-[#178a45] text-white shadow-[0_7px_15px_rgba(31,168,85,0.13)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
          >
            <WhatsAppIcon />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenB2BModal("Entretien de bureaux")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#123e38] hover:bg-[#0d2f2b] text-white hover:-translate-y-[1px] transition-all whitespace-nowrap cursor-pointer"
          >
            Devis entreprise →
          </button>
        </div>
      </div>
    </section>
  );
}
