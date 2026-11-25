"use client";

import React from "react";

interface ReferencesSectionProps {
  onOpenB2BModal: (service?: string) => void;
}

const REFERENCES = [
  "Auto Nejma",
  "Swissport Maroc",
  "Glovo Maroc",
  "Domaine Rosaroum",
  "SUPEQUIP",
  "ASFOEX Logistics",
];

export default function ReferencesSection({
  onOpenB2BModal,
}: ReferencesSectionProps) {
  return (
    <section
      id="references"
      className="bg-[#123f39] text-white py-[40px] md:py-[46px]"
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        <div className="flex flex-col sm:flex-row justify-between gap-[16px] sm:items-end">
          <div>
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#9ce7ce]">
              ILS NOUS FONT CONFIANCE
            </span>
            <h2 className="text-[25px] md:text-[28px] font-extrabold tracking-[-0.035em] leading-[1.12] my-[9px] text-white">
              Des entreprises exigeantes, des sites suivis au quotidien.
            </h2>
            <p className="text-[13px] text-[#c7e6dc] leading-[1.6] m-0">
              Des secteurs très différents, chacun avec ses exigences : nous adaptons nos équipes à chaque site.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenB2BModal("Entretien de bureaux")}
            className="inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-transparent text-white border border-[#6fa99b] hover:bg-white/10 hover:-translate-y-[1px] transition-all text-center cursor-pointer self-start sm:self-end shrink-0"
          >
            Demander un devis entreprise →
          </button>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-6 gap-[7px] md:gap-[9px] mt-[25px]">
          {REFERENCES.map((name) => (
            <div
              key={name}
              className="border border-[#3c6c62] bg-[#1c514a] px-[5px] py-[10px] md:px-[10px] md:py-[16px] min-h-[60px] md:min-h-[75px] grid place-items-center text-center rounded-[10px] text-[#e9f8f2] text-[11px] md:text-[13px] font-extrabold leading-[1.2]"
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
