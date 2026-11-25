"use client";

import React from "react";

interface ProComparisonSectionProps {
  onOpenB2BModal: (service?: string) => void;
}

export default function ProComparisonSection({
  onOpenB2BModal,
}: ProComparisonSectionProps) {
  return (
    <section
      id="solutions-entreprises"
      aria-labelledby="compare-title"
      className="bg-[#f1f7f4] py-[36px] pb-[39px] md:py-[58px] md:pb-[60px]"
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        <div className="max-w-[760px] mb-[23px]">
          <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            POUR LES ENTREPRISES
          </span>
          <h2
            id="compare-title"
            className="text-[25px] md:text-[clamp(26px,3vw,38px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.15] my-[8px]"
          >
            Deux façons de confier votre propreté à notre équipe.
          </h2>
          <p className="text-[13px] md:text-[15px] text-[#52746a] leading-[1.55] m-0">
            Que vous ayez déjà votre matériel ou que vous préfériez tout externaliser, choisissez le niveau d&apos;accompagnement adapté.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px] md:gap-[18px]">
          {/* Gestion RH */}
          <article className="bg-white border border-[#dcebe5] rounded-[19px] p-[18px_17px_17px] md:p-[27px_27px_25px] shadow-[0_9px_26px_rgba(10,69,57,0.043)] flex flex-col">
            <div className="flex items-center gap-[10px]">
              <span
                aria-hidden="true"
                className="grid place-items-center w-[38px] h-[38px] rounded-[12px] bg-[#e4f5ec] text-[#087e69] text-[22px]"
              >
                ♧
              </span>
              <span className="text-[#327969] text-[11px] font-extrabold uppercase tracking-[0.04em]">
                Personnel &amp; organisation
              </span>
            </div>

            <h3 className="mt-[12px] mb-[8px] text-[#123a34] text-[21px] md:text-[24px] font-extrabold tracking-[-0.03em] leading-[1.15]">
              Gestion RH
            </h3>

            <p className="md:min-h-[62px] text-[#516f67] leading-[1.5] text-[14px] m-0">
              Nous prenons en charge le recrutement, l&apos;administration et le suivi du personnel affecté à vos locaux.
            </p>

            <ul className="p-0 list-none mt-[12px] mb-[23px] grid gap-[8px] text-[#2d5d51] text-[13px] flex-1">
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Équipes dédiées selon vos besoins</span>
              </li>
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Gestion et coordination RH</span>
              </li>
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Suivi de la continuité de service</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => onOpenB2BModal("Gestion RH")}
              className="w-full inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-white text-[#006658] border border-[#98cdc1] hover:bg-[#f4fbf8] hover:-translate-y-[1px] transition-all cursor-pointer"
            >
              Étudier mon besoin RH →
            </button>
          </article>

          {/* Gestion 360° */}
          <article className="bg-[#fbfffd] border border-[#9cd7c7] rounded-[19px] p-[18px_17px_17px] md:p-[27px_27px_25px] shadow-[0_9px_26px_rgba(10,69,57,0.043)] flex flex-col">
            <div className="flex items-center gap-[10px]">
              <span
                aria-hidden="true"
                className="grid place-items-center w-[38px] h-[38px] rounded-[12px] bg-[#e4f5ec] text-[#087e69] text-[22px]"
              >
                ✦
              </span>
              <span className="text-[#327969] text-[11px] font-extrabold uppercase tracking-[0.04em]">
                Solution intégrale
              </span>
            </div>

            <h3 className="mt-[12px] mb-[8px] text-[#123a34] text-[21px] md:text-[24px] font-extrabold tracking-[-0.03em] leading-[1.15]">
              Gestion 360°
            </h3>

            <p className="md:min-h-[62px] text-[#516f67] leading-[1.5] text-[14px] m-0">
              Nous organisons la propreté de bout en bout, avec les moyens humains et matériels définis pour votre site.
            </p>

            <ul className="p-0 list-none mt-[12px] mb-[23px] grid gap-[8px] text-[#2d5d51] text-[13px] flex-1">
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Personnel de nettoyage</span>
              </li>
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Produits et équipements prévus au contrat</span>
              </li>
              <li className="flex items-start gap-[9px]">
                <span aria-hidden="true" className="text-[#008c71] font-black shrink-0">
                  ✓
                </span>
                <span>Supervision et contrôle qualité</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => onOpenB2BModal("Gestion intégrale 360°")}
              className="w-full inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] hover:-translate-y-[1px] transition-all cursor-pointer"
            >
              Demander une solution 360° →
            </button>
          </article>
        </div>

        {/* Visite technique banner */}
        <div className="mt-[15px] bg-[#e3f3ed] border border-[#cee9de] py-[12px] px-[18px] rounded-[13px] flex flex-wrap md:flex-nowrap items-center gap-[8px] md:gap-[14px]">
          <span aria-hidden="true" className="text-[24px] text-[#087e69] leading-none shrink-0">
            ⌖
          </span>
          <p className="m-0 text-[12px] md:text-[13px] leading-[1.5] text-[#153d38] basis-[calc(100%-40px)] md:basis-auto flex-1">
            <strong className="font-extrabold">Visite technique sur site.</strong> Nous venons voir vos locaux avant de vous faire une proposition : vous recevez un devis juste, adapté à votre site.
          </p>
          <button
            type="button"
            onClick={() => onOpenB2BModal("Visite technique")}
            className="border-0 bg-transparent underline underline-offset-2 text-[#087e69] hover:text-[#005a4c] font-extrabold text-[13px] cursor-pointer ml-[32px] md:ml-0 whitespace-nowrap"
          >
            Demander une visite →
          </button>
        </div>
      </div>
    </section>
  );
}
