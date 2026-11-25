"use client";

import React from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer } from "@/lib/v32-utils";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

interface HowItWorksSectionProps {
  onOpenB2BModal: (service?: string) => void;
}

export default function HowItWorksSection({
  onOpenB2BModal,
}: HowItWorksSectionProps) {
  const { config } = useSiteConfig();
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waReserveHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je souhaite réserver un ménage à domicile."
  );
  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;

  return (
    <section id="fonctionnement" className="py-[56px] md:py-[88px] bg-white">
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        <div className="mb-[20px] md:mb-[30px]">
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            SIMPLE ET RAPIDE
          </span>
          <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
            Comment ça marche ?
          </h2>
          <p className="text-[12px] md:text-[15px] text-[#648079] max-w-[590px] leading-[1.6] m-0">
            En ligne, par WhatsApp ou par téléphone : comme vous préférez.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[10px] md:gap-[20px]">
          {/* B2C Card */}
          <article className="border border-[#dbeae4] rounded-[18px] p-[19px_17px] md:p-[26px_26px_27px] bg-[#f8fcfa] flex flex-col">
            <div className="flex justify-between items-center gap-[14px] mb-[24px]">
              <h3 className="text-[20px] md:text-[22px] font-extrabold text-[#153d38] tracking-[-0.035em] m-0">
                Pour votre maison
              </h3>
              <span className="text-[12px] font-extrabold text-[#007d6d]">
                RÉSERVATION
              </span>
            </div>

            <div className="grid grid-cols-3 gap-[12px] flex-1">
              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  1
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  Choisissez
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Service, durée, date et nombre d&apos;intervenantes.
                </p>
              </div>

              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  2
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  On vous rappelle
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Nous confirmons le créneau et votre intervenante.
                </p>
              </div>

              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  3
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  C&apos;est propre
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Vous payez en espèces ou par virement.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-[9px] flex-wrap mt-[24px]">
              <Link
                href="/services/particulier/menage-standard"
                onClick={() =>
                  pushDataLayer({
                    event: "booking_start_click",
                    location: "comment_b2c",
                  })
                }
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-[10px] min-h-[44px] md:min-h-[48px] px-[14px] md:px-[19px] py-[10px] md:py-[12px] rounded-[10px] font-extrabold text-[12px] md:text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
              >
                <span>Réserver mon ménage</span>
                <span aria-hidden="true" className="text-[19px] leading-none">
                  →
                </span>
              </Link>

              <a
                href={waReserveHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  pushDataLayer({
                    event: "whatsapp_click",
                    location: "comment_b2c",
                  })
                }
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-[8px] min-h-[44px] md:min-h-[48px] px-[14px] md:px-[19px] py-[10px] md:py-[12px] rounded-[10px] font-extrabold text-[12px] md:text-[13px] bg-white text-[#137a3e] border border-[#9fd9b5] hover:bg-[#f4fbf7] hover:-translate-y-[1px] transition-all whitespace-nowrap"
              >
                <WhatsAppIcon />
                <span>Par WhatsApp</span>
              </a>
            </div>
          </article>

          {/* B2B Card */}
          <article className="border border-[#eae5da] rounded-[18px] p-[19px_17px] md:p-[26px_26px_27px] bg-[#f8f6f1] flex flex-col">
            <div className="flex justify-between items-center gap-[14px] mb-[24px]">
              <h3 className="text-[20px] md:text-[22px] font-extrabold text-[#153d38] tracking-[-0.035em] m-0">
                Pour votre entreprise
              </h3>
              <span className="text-[12px] font-extrabold text-[#007d6d]">
                ÉTUDE ET DEVIS
              </span>
            </div>

            <div className="grid grid-cols-3 gap-[12px] flex-1">
              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  1
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  Présentez
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Vos sites, surfaces, horaires et contraintes.
                </p>
              </div>

              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  2
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  Échangeons
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Votre account manager précise le besoin avec vous.
                </p>
              </div>

              <div>
                <div className="w-[31px] h-[31px] rounded-full bg-[#dbf0e7] text-[#007d6d] grid place-items-center font-black text-[13px]">
                  3
                </div>
                <strong className="block mt-[12px] mb-[7px] text-[11px] md:text-[12px] font-extrabold text-[#153d38] leading-[1.35]">
                  Démarrons
                </strong>
                <p className="m-0 text-[#648079] text-[10px] md:text-[11px] leading-[1.5]">
                  Proposition claire, puis mise en place et suivi qualité.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-[9px] flex-wrap mt-[24px]">
              <button
                type="button"
                onClick={() => onOpenB2BModal("Entretien de bureaux")}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-[10px] min-h-[44px] md:min-h-[48px] px-[14px] md:px-[19px] py-[10px] md:py-[12px] rounded-[10px] font-extrabold text-[12px] md:text-[13px] bg-[#123e38] hover:bg-[#0d2f2b] text-white hover:-translate-y-[1px] transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Demander un devis</span>
                <span aria-hidden="true" className="text-[19px] leading-none">
                  →
                </span>
              </button>

              <a
                href={primaryPhoneHref}
                onClick={() =>
                  pushDataLayer({
                    event: "phone_click",
                    phone_location: "comment_b2b",
                    phone_number: primaryPhone,
                  })
                }
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-[8px] min-h-[44px] md:min-h-[48px] px-[14px] md:px-[19px] py-[10px] md:py-[12px] rounded-[10px] font-extrabold text-[12px] md:text-[13px] bg-white text-[#006658] border border-[#98cdc1] hover:bg-[#f4fbf8] hover:-translate-y-[1px] transition-all whitespace-nowrap"
              >
                <PhoneIcon />
                <span>{primaryPhone}</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
