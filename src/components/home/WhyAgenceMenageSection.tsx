"use client";

import React from "react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer } from "@/lib/v32-utils";
import { WhatsAppIcon } from "@/components/home/HomeIcons";

const ENGAGEMENTS = [
  {
    icon: "♡",
    title: "La même intervenante",
    description:
      "En abonnement, nous gardons la même intervenante chez vous dans la mesure du possible.",
  },
  {
    icon: "♙",
    title: "Une équipe qui suit",
    description:
      "Responsable ménage, responsable qualité et account managers suivent chaque client.",
  },
  {
    icon: "☑",
    title: "Des prix clairs",
    description:
      "Tarif affiché en ligne. Options et frais de zone indiqués avant validation.",
  },
  {
    icon: "DH",
    title: "Paiement simple",
    description:
      "En espèces ou par virement. Paiement en ligne bientôt disponible.",
  },
  {
    icon: "⇄",
    title: "Jamais sans solution",
    description:
      "Votre intervenante est absente ? Nous vous envoyons une remplaçante dans la journée.",
  },
  {
    icon: "⛨",
    title: "Prestations assurées",
    description:
      "En cas de casse pendant une intervention, notre assurance prend le relais.",
  },
];

export default function WhyAgenceMenageSection() {
  const { config } = useSiteConfig();
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question."
  );

  return (
    <section
      id="engagements"
      className="py-[56px] md:py-[88px] bg-[#edf7f2] border-y border-[#e1efe8]"
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px] grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-[19px] md:gap-[25px] lg:gap-[55px] items-center">
        <div>
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            POURQUOI AGENCE MÉNAGE
          </span>
          <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
            Ce qui change quand vous passez par nous.
          </h2>
          <p className="text-[13px] md:text-[15px] text-[#648079] leading-[1.62] mt-0 mb-[20px]">
            Avec une femme de ménage trouvée seule, tout repose sur vous : la recherche, les imprévus, le suivi. Avec Agence Ménage, une équipe organise et suit chaque intervention.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              pushDataLayer({
                event: "whatsapp_click",
                location: "pourquoi",
              })
            }
            className="inline-flex items-center justify-center gap-[10px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#1fa855] hover:bg-[#178a45] text-white shadow-[0_7px_15px_rgba(31,168,85,0.13)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
          >
            <WhatsAppIcon />
            <span>Poser une question</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-[9px] md:gap-[10px] lg:gap-[13px]">
          {ENGAGEMENTS.map((item) => (
            <article
              key={item.title}
              className="p-[16px] md:p-[24px] bg-white border border-[#dbece4] rounded-[16px]"
            >
              <div
                aria-hidden="true"
                className="text-[24px] font-bold text-[#153d38] mb-[14px] leading-none"
              >
                {item.icon}
              </div>
              <h3 className="text-[14px] md:text-[17px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-0 mb-[8px]">
                {item.title}
              </h3>
              <p className="text-[11px] md:text-[12px] text-[#648079] leading-[1.6] m-0">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
