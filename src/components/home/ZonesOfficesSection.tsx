"use client";

import React from "react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import type { MarrakechStatus } from "@/lib/v32-utils";

interface ZonesOfficesSectionProps {
  marrakechStatus: MarrakechStatus;
}

export default function ZonesOfficesSection({
  marrakechStatus,
}: ZonesOfficesSectionProps) {
  const { config } = useSiteConfig();

  const casaLabel = config.bureau_casa_label || "Bureau Casablanca";
  const casaAddress =
    config.bureau_casa_address || "36 boulevard d'Anfa, résidence Anafe A, 7e étage";
  const rabatLabel = config.bureau_rabat_label || "Bureau Rabat";
  const rabatAddress =
    config.bureau_rabat_address ||
    "Avenue Hassan II, centre commercial Reda, porte G, appt. 49";

  const heading =
    marrakechStatus === "hidden"
      ? "Nos interventions à Casablanca et Rabat."
      : "Nos interventions à Casablanca, Rabat et Marrakech.";

  const subtitle =
    marrakechStatus === "active"
      ? "Bureaux à Casablanca et Rabat ; interventions particuliers à Casablanca, Rabat et Marrakech. Nos prestations entreprises sont étudiées partout au Maroc selon le projet."
      : marrakechStatus === "hidden"
        ? "Bureaux à Casablanca et Rabat. Nos prestations entreprises sont étudiées partout au Maroc selon le projet."
        : "Bureaux à Casablanca et Rabat ; lancement opérationnel à Marrakech en préparation. Nos prestations entreprises sont étudiées partout au Maroc selon le projet.";

  const partTitle =
    marrakechStatus === "hidden"
      ? "Particuliers — Casablanca · Rabat"
      : "Particuliers — Casablanca · Rabat · Marrakech";

  const partText =
    marrakechStatus === "active"
      ? "Ménage à domicile à Casablanca, Rabat et Marrakech. La couverture de votre quartier et les frais éventuels sont vérifiés avant confirmation."
      : marrakechStatus === "hidden"
        ? "Ménage à domicile à Casablanca et Rabat. La couverture de votre quartier et les frais éventuels sont vérifiés avant confirmation."
        : "Ménage à domicile à Casablanca et Rabat ; ouverture de Marrakech selon les services activés. La couverture de votre quartier et les frais éventuels sont vérifiés avant confirmation.";

  return (
    <section id="zones" className="py-[56px] md:py-[88px] bg-[#f7faf9]">
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        <div className="mb-[20px] md:mb-[30px]">
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            NOS BUREAUX ET ZONES
          </span>
          <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
            {heading}
          </h2>
          <p className="text-[12px] md:text-[15px] text-[#648079] max-w-[590px] leading-[1.6] m-0">
            {subtitle}
          </p>
        </div>

        {/* 2 Zone Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[10px] md:gap-[18px]">
          <article className="p-[20px] md:p-[27px] bg-white rounded-[18px] border border-[#dbeae4]">
            <div className="flex items-center gap-[12px] mb-[10px]">
              <span
                aria-hidden="true"
                className="bg-[#e6f6ef] text-[#007d6d] text-[24px] rounded-[13px] px-[11px] py-[8px] leading-none shrink-0"
              >
                ⌂
              </span>
              <h3 className="text-[18px] md:text-[20px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.18] m-0">
                {partTitle}
              </h3>
            </div>
            <p className="text-[13px] text-[#648079] leading-[1.6] m-0">
              {partText}
            </p>
          </article>

          <article className="p-[20px] md:p-[27px] bg-white rounded-[18px] border border-[#dbeae4]">
            <div className="flex items-center gap-[12px] mb-[10px]">
              <span
                aria-hidden="true"
                className="bg-[#e6f6ef] text-[#007d6d] text-[24px] rounded-[13px] px-[11px] py-[8px] leading-none shrink-0"
              >
                ▤
              </span>
              <h3 className="text-[18px] md:text-[20px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.18] m-0">
                Entreprises — partout au Maroc
              </h3>
            </div>
            <p className="text-[13px] text-[#648079] leading-[1.6] m-0">
              Entretien de locaux, Gestion RH et Gestion 360°, selon vos implantations et vos volumes. Votre account manager étudie chaque site.
            </p>
          </article>
        </div>

        {/* 2 Real Physical Offices (Casablanca & Rabat only — never invent Marrakech address) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px] mt-[16px]">
          <div className="flex gap-[12px] items-start bg-white border border-[#dbeae4] rounded-[14px] p-[16px]">
            <span
              aria-hidden="true"
              className="w-[34px] h-[34px] rounded-full bg-[#eef8f3] text-[#007d6d] grid place-items-center shrink-0 text-[16px]"
            >
              📍
            </span>
            <div>
              <b className="block text-[14px] font-extrabold text-[#153d38]">
                {casaLabel}
              </b>
              <span className="block text-[13px] text-[#648079] leading-[1.5] mt-0.5">
                {casaAddress}
              </span>
            </div>
          </div>

          <div className="flex gap-[12px] items-start bg-white border border-[#dbeae4] rounded-[14px] p-[16px]">
            <span
              aria-hidden="true"
              className="w-[34px] h-[34px] rounded-full bg-[#eef8f3] text-[#007d6d] grid place-items-center shrink-0 text-[16px]"
            >
              📍
            </span>
            <div>
              <b className="block text-[14px] font-extrabold text-[#153d38]">
                {rabatLabel}
              </b>
              <span className="block text-[13px] text-[#648079] leading-[1.5] mt-0.5">
                {rabatAddress}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Marrakech Notice Strip */}
        {marrakechStatus !== "hidden" && (
          <div
            id="marrakechNotice"
            className="block sm:flex items-center gap-[12px] mt-[14px] border border-[#b8e4d3] rounded-[12px] p-[14px] bg-[#f3faf6] text-[#286256] text-[12px]"
          >
            {marrakechStatus === "active" ? (
              <>
                <strong className="block sm:inline shrink-0 text-[#005d4e] font-extrabold mb-[5px] sm:mb-0">
                  📍 Marrakech — service ouvert
                </strong>
                <span className="leading-[1.55]">
                  Consultez les prestations éligibles et confirmez votre quartier avant la réservation. Aucun bureau physique n’est indiqué à Marrakech.
                </span>
              </>
            ) : (
              <>
                <strong className="block sm:inline shrink-0 text-[#005d4e] font-extrabold mb-[5px] sm:mb-0">
                  📍 Marrakech — ouverture en préparation
                </strong>
                <span className="leading-[1.55]">
                  Les prestations et quartiers disponibles apparaîtront après activation de la nouvelle zone. Aucun bureau physique n&apos;est annoncé à Marrakech.
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
