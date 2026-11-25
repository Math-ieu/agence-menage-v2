"use client";

import React, { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import terrainImg from "@/assets/terrain-intervenante.jpg";
import mehdiImg from "@/assets/team/Mehdi HARIT.webp";
import zinebImg from "@/assets/team/Zineb BOUNEFFAH.webp";
import dianneImg from "@/assets/team/Dianne ADOTE.webp";
import imaneImg from "@/assets/team/Imane HARIT.webp";
import julienImg from "@/assets/team/Julien COSTANT.webp";
import kaoutarImg from "@/assets/team/Kaoutar IDRISSI .webp";
import hasnaImg from "@/assets/team/Hasna BOUADILI.webp";
import nouraImg from "@/assets/team/Noura GOUJANE.webp";
import parfaiteImg from "@/assets/team/Parfaite FLEAN.webp";
import meriemImg from "@/assets/team/Meriem GUERRI.webp";

interface TeamMember {
  name: string;
  role: string;
  image: StaticImageData;
  extra?: boolean;
}

const TEAM_MEMBERS: TeamMember[] = [
  { name: "Mehdi HARIT", role: "Directeur général", image: mehdiImg },
  { name: "Zineb BOUNEFFAH", role: "Responsable Nettoyage", image: zinebImg },
  { name: "Dianne ADOTE", role: "Chargée de com", image: dianneImg },
  { name: "Imane HARIT", role: "Chargée de recrutement", image: imaneImg },
  {
    name: "Julien COSTAN ZANON",
    role: "Directeur des opérations",
    image: julienImg,
    extra: true,
  },
  {
    name: "Kaoutar IDRISSI",
    role: "Account manager",
    image: kaoutarImg,
    extra: true,
  },
  {
    name: "Hasna BOUADILI",
    role: "Responsable qualité",
    image: hasnaImg,
    extra: true,
  },
  {
    name: "Noura GOUJANE",
    role: "Chargée de recrutement",
    image: nouraImg,
    extra: true,
  },
  {
    name: "Parfaite FLEAN",
    role: "Chargée de recrutement",
    image: parfaiteImg,
    extra: true,
  },
  {
    name: "Meriem GUERRI",
    role: "Chargée de recrutement",
    image: meriemImg,
    extra: true,
  },
];

const ORG_CHIPS = [
  { count: "1", label: "directeur général" },
  { count: "2", label: "account managers" },
  { count: "1", label: "responsable qualité" },
  { count: "1", label: "responsable ménage" },
  { count: "2", label: "chargés recrutement & administration" },
  { count: null, label: "+ nos intervenantes" },
];

export default function TeamCompactSection() {
  const [expanded, setExpanded] = useState(false);

  const visibleMembers = expanded
    ? TEAM_MEMBERS
    : TEAM_MEMBERS.filter((m) => !m.extra);

  return (
    <section
      id="equipe"
      aria-labelledby="team-v3-title"
      className="py-[37px] md:py-[62px] border-t border-[#e0eee8]"
      style={{ background: "linear-gradient(180deg, #f8fcfa, #ffffff)" }}
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        {/* Intro + Terrain Vignette */}
        <div className="grid grid-cols-[1fr_108px] max-[360px]:grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-[12px] md:gap-[30px] items-center mb-[15px] md:mb-[22px]">
          <div>
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
              L&apos;HUMAIN DERRIÈRE VOS PRESTATIONS
            </span>
            <h2
              id="team-v3-title"
              className="text-[24px] md:text-[clamp(28px,3vw,40px)] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.16] mt-[9px] mb-[12px]"
            >
              Une équipe réelle. Un suivi humain.
            </h2>
            <p className="text-[12px] md:text-[14px] text-[#52746a] leading-[1.45] md:leading-[1.65] max-w-[720px] m-0">
              Derrière chaque ménage ou prestation professionnelle, des personnes organisent les interventions, accompagnent nos clients et suivent la qualité.
            </p>
          </div>

          <div className="max-[360px]:hidden h-[116px] md:h-[130px] relative rounded-[12px] md:rounded-[16px] overflow-hidden bg-[#dbeee6]">
            <Image
              src={terrainImg}
              alt="Intervenante Agence Ménage sur le terrain"
              fill
              sizes="(max-width: 768px) 108px, 220px"
              className="object-cover object-[50%_33%]"
            />
            <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0b322e]/85 to-transparent text-[9px] md:text-[11px] font-bold text-white px-[7px] pt-[10px] pb-[6px] md:px-[12px] md:pt-[17px] md:pb-[10px] leading-tight">
              Nos intervenantes sur le terrain
            </span>
          </div>
        </div>

        {/* Organization Chips */}
        <div className="flex flex-wrap justify-start gap-[8px] mt-[-4px] mb-[18px]">
          {ORG_CHIPS.map((chip) => (
            <span
              key={chip.label}
              className="bg-white border border-[#d6e9e1] rounded-full px-[9px] py-[5px] md:px-[11px] md:py-[6px] text-[10.5px] md:text-[11.5px] font-bold text-[#2b5a50]"
            >
              {chip.count && (
                <b className="text-[#007d6d] font-extrabold mr-1">{chip.count}</b>
              )}
              {chip.label}
            </span>
          ))}
        </div>

        {/* Team Member Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[10px] md:gap-[13px]">
          {visibleMembers.map((member) => (
            <article
              key={member.name}
              className="bg-white border border-[#e0ede8] rounded-[16px] overflow-hidden shadow-[0_8px_18px_rgba(12,69,52,0.043)] transition-transform duration-200 hover:-translate-y-[2px]"
            >
              <div className="h-[116px] md:h-[145px] relative overflow-hidden bg-gradient-to-br from-[#e6f4ee] to-[#d1e5dd]">
                <Image
                  src={member.image}
                  alt={`${member.name} — ${member.role}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 280px"
                  className="object-cover object-[center_20%]"
                />
              </div>
              <div className="p-[10px] md:p-[11px_13px_13px]">
                <strong className="block text-[12px] md:text-[13px] font-extrabold text-[#113e35] leading-snug">
                  {member.name}
                </strong>
                <span className="block text-[#48766a] text-[11px] mt-[3px] leading-snug">
                  {member.role}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Footer Benefits Bar + Expand Button */}
        <div className="mt-[14px] md:mt-[17px] border border-[#e0efe8] bg-[#f2faf6] rounded-[14px] p-[11px] md:py-[12px] md:px-[16px] flex flex-col md:flex-row items-center justify-between gap-[12px] md:gap-[20px]">
          <div className="flex flex-wrap justify-center md:justify-start gap-x-[14px] gap-y-[7px] md:gap-x-[26px] md:gap-y-[12px] font-bold text-[10px] md:text-[12px] text-[#2f7160]">
            <span>✓ Intervenantes recrutées par nous</span>
            <span>✓ Responsable qualité dédiée</span>
            <span>✓ Remplaçante dans la journée</span>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full md:w-auto inline-flex items-center justify-center gap-[8px] min-h-[44px] md:min-h-[48px] px-[19px] py-[10px] md:py-[12px] rounded-[10px] font-extrabold text-[13px] bg-white text-[#006658] border border-[#98cdc1] hover:bg-[#f4fbf8] transition-all whitespace-nowrap cursor-pointer"
          >
            {expanded ? (
              <>
                <span>Voir moins de portraits</span>
                <span aria-hidden="true">↑</span>
              </>
            ) : (
              <>
                <span>Voir toute l’équipe</span>
                <span aria-hidden="true">↓</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
