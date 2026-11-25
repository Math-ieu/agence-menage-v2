"use client";

import React from "react";
import { HOME_FAQ_ITEMS } from "@/constants/home-faq";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer } from "@/lib/v32-utils";
import { WhatsAppIcon } from "@/components/home/HomeIcons";

export default function HomeFaqSection() {
  const { config } = useSiteConfig();
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question."
  );

  return (
    <section id="faq" className="py-[56px] md:py-[88px] bg-white">
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px] grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] gap-[18px] md:gap-[55px]">
        <div>
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            BON À SAVOIR
          </span>
          <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
            Vos questions, nos réponses.
          </h2>
          <p className="text-[14px] text-[#648079] leading-[1.62] mt-0 mb-[20px]">
            Vous ne trouvez pas votre réponse ? Écrivez-nous, on vous répond directement.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              pushDataLayer({
                event: "whatsapp_click",
                location: "faq",
              })
            }
            className="inline-flex items-center justify-center gap-[10px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#1fa855] hover:bg-[#178a45] text-white shadow-[0_7px_15px_rgba(31,168,85,0.13)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
          >
            <WhatsAppIcon />
            <span>Poser ma question</span>
          </a>
        </div>

        <div className="grid gap-[9px]">
          {HOME_FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group border border-[#dce9e4] rounded-[12px] bg-[#fcfefd]"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-[10px] text-[12px] md:text-[13px] font-extrabold text-[#153d38] p-[14px] md:py-[17px] md:px-[19px] select-none">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="text-[22px] text-[#007d6d] font-normal leading-none shrink-0 group-open:hidden"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="text-[22px] text-[#007d6d] font-normal leading-none shrink-0 hidden group-open:inline"
                >
                  −
                </span>
              </summary>
              <p className="border-t border-[#eef3f0] px-[14px] pt-[12px] pb-[15px] md:px-[18px] md:pt-[13px] md:pb-[15px] m-0 text-[#59766c] text-[11px] md:text-[12px] leading-[1.65]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
