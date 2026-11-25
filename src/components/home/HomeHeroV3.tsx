"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import terrainImg from "@/assets/terrain-intervenante.jpg";
import entrepriseHeroImg from "@/assets/hero-home-entreprise.webp";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import {
  pushDataLayer,
  type AudienceType,
  type MarrakechStatus,
} from "@/lib/v32-utils";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

interface HomeHeroV3Props {
  marrakechStatus: MarrakechStatus;
  onSelectAudience: (audience: AudienceType) => void;
  onOpenB2BModal: (service?: string) => void;
}

export default function HomeHeroV3({
  marrakechStatus,
  onSelectAudience,
  onOpenB2BModal,
}: HomeHeroV3Props) {
  const { config } = useSiteConfig();
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;

  const waReserveHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je souhaite réserver un ménage à domicile."
  );
  const waHelpHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question sur vos services."
  );

  const eyebrowText =
    marrakechStatus === "hidden"
      ? "CASABLANCA · RABAT · PARTICULIERS ET ENTREPRISES"
      : "CASABLANCA · RABAT · MARRAKECH · PARTICULIERS ET ENTREPRISES";

  const subtitleText =
    marrakechStatus === "active"
      ? "Même intervenante en abonnement, remplaçante dans la journée si besoin, prestations assurées. À Casablanca, Rabat et Marrakech pour les particuliers ; projets entreprises partout au Maroc."
      : marrakechStatus === "hidden"
        ? "Même intervenante en abonnement, remplaçante dans la journée si besoin, prestations assurées. À Casablanca et Rabat pour les particuliers ; projets entreprises partout au Maroc."
        : "Même intervenante en abonnement, remplaçante dans la journée si besoin, prestations assurées. À Casablanca, Rabat et bientôt Marrakech pour les particuliers ; projets entreprises partout au Maroc.";

  return (
    <section
      className="pt-[22px] pb-[26px] md:pt-[42px] md:pb-[48px]"
      style={{
        background:
          "radial-gradient(circle at 10% 2%, #e7f6f0, transparent 30%), radial-gradient(circle at 95% 55%, #f6f1e4, transparent 38%), #f9fbf9",
      }}
    >
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        {/* Hero Intro */}
        <div className="md:mb-[23px]">
          <span className="block text-[10px] md:text-[11px] tracking-[0.065em] md:tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
            {eyebrowText}
          </span>

          <h1 className="font-extrabold text-[#153d38] max-w-[960px] text-[24px] min-[380px]:text-[28px] md:text-[clamp(30px,3.5vw,48px)] leading-[1.14] md:leading-[1.09] tracking-[-0.025em] md:tracking-[-0.035em] my-[9px] md:mt-[12px] md:mb-[14px]">
            Ménage à domicile ou nettoyage d’entreprise : une équipe à vos côtés.
          </h1>

          <p className="text-[12.5px] md:text-[17px] text-[#57776e] leading-[1.45] md:leading-[1.48] max-w-[500px] md:max-w-[810px] m-0">
            {subtitleText}
          </p>

          {/* Rating & Trust Line */}
          <div className="mt-[10px] md:mt-[16px] flex flex-wrap items-center gap-x-[12px] gap-y-[6px] md:gap-x-[16px] md:gap-y-[8px] text-[11px] md:text-[13.5px] text-[#36594f]">
            <a
              href="#avis"
              aria-label="Consulter les informations sur les avis clients"
              className="inline-flex items-center gap-[5px] hover:text-[#007d6d] transition-colors"
            >
              <span
                aria-hidden="true"
                className="text-[#f4b400] text-[12px] md:text-[16px] tracking-[1px]"
              >
                ★★★★★
              </span>
              <strong className="text-[#153d38] font-bold">4,7/5</strong>
              <span>· 41 avis Google</span>
            </a>

            <span
              aria-hidden="true"
              className="hidden md:inline-block w-[4px] h-[4px] rounded-full bg-[#9fbfb5]"
            />

            <span>
              <strong className="text-[#153d38] font-bold">240 DH TTC</strong> · 4 h · 1 intervenante
            </span>

            <span
              aria-hidden="true"
              className="hidden md:inline-block w-[4px] h-[4px] rounded-full bg-[#9fbfb5]"
            />

            <span className="hidden md:inline">
              <strong className="text-[#153d38] font-bold">2 bureaux</strong> · Casablanca et Rabat
            </span>
          </div>

          {/* Mobile 2-Column Gateway (<= 767px) */}
          <div
            aria-label="Choisir votre besoin"
            className="grid md:hidden grid-cols-2 gap-[9px] mt-[18px] mb-[9px]"
          >
            <Link
              href="/services/particulier/menage-standard"
              onClick={() => {
                onSelectAudience("part");
                pushDataLayer({
                  event: "hero_service_click",
                  location: "mobile_hero_b2c",
                  audience: "part",
                });
              }}
              className="border border-[#cde5dc] bg-white rounded-[15px] p-[14px_12px] max-[360px]:p-[12px_9px] min-h-[164px] max-[360px]:min-h-[161px] flex flex-col gap-[5px] text-[#164d41] shadow-[0_5px_15px_rgba(20,88,73,0.04)] active:scale-[0.99] transition-transform"
            >
              <span
                aria-hidden="true"
                className="text-[24px] text-[#087e69] leading-none"
              >
                ⌂
              </span>
              <strong className="text-[13px] max-[360px]:text-[12px] font-extrabold leading-[1.22] text-[#153d38]">
                Pour ma maison
              </strong>
              <span className="text-[10px] leading-[1.3] text-[#58766e] min-h-[26px]">
                Réserver un ménage
              </span>
              <b className="text-[#087f6c] text-[12px] font-extrabold">
                Dès 240 DH
              </b>
              <em className="not-italic text-[11px] text-white bg-[#087c69] rounded-[9px] py-[8px] px-[5px] text-center font-extrabold block mt-auto">
                Réserver <span aria-hidden="true">→</span>
              </em>
            </Link>

            <a
              href="#solutions-entreprises"
              onClick={() => {
                onSelectAudience("pro");
                pushDataLayer({
                  event: "hero_service_click",
                  location: "mobile_hero_b2b",
                  audience: "pro",
                });
              }}
              className="border border-[#d5e0dc] bg-white rounded-[15px] p-[14px_12px] max-[360px]:p-[12px_9px] min-h-[164px] max-[360px]:min-h-[161px] flex flex-col gap-[5px] text-[#164d41] shadow-[0_5px_15px_rgba(20,88,73,0.04)] active:scale-[0.99] transition-transform"
            >
              <span
                aria-hidden="true"
                className="text-[24px] text-[#087e69] leading-none"
              >
                ▤
              </span>
              <strong className="text-[13px] max-[360px]:text-[12px] font-extrabold leading-[1.22] text-[#153d38]">
                Pour mon entreprise
              </strong>
              <span className="text-[10px] leading-[1.3] text-[#58766e] min-h-[26px]">
                RH · Entretien · 360°
              </span>
              <b className="text-[#087f6c] text-[12px] font-extrabold">
                Sur devis
              </b>
              <em className="not-italic text-[11px] text-white bg-[#1e514b] rounded-[9px] py-[8px] px-[5px] text-center font-extrabold block mt-auto">
                Nos solutions <span aria-hidden="true">→</span>
              </em>
            </a>
          </div>

          <div className="block md:hidden text-center text-[10.5px] mt-[7px] text-[#477264]">
            <a
              href={waHelpHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushDataLayer({
                  event: "whatsapp_click",
                  location: "hero_assistance",
                  audience: "part",
                })
              }
              className="text-[#107f6e] underline underline-offset-2 font-medium"
            >
              Une question ? Parler à notre équipe sur WhatsApp ↗
            </a>
          </div>
        </div>

        {/* Desktop 50/50 B2C & B2B Cards (>= 768px) */}
        <div className="hidden md:grid grid-cols-2 gap-[20px]">
          {/* Card 1: Particuliers */}
          <article className="bg-white border border-[#dbeae4] shadow-[0_18px_48px_rgba(17,59,50,0.063)] overflow-hidden rounded-[22px] flex flex-col">
            <div className="h-[180px] relative overflow-hidden bg-[#d7ebe1]">
              <Image
                src={terrainImg}
                alt="Intervenante Agence Ménage en tenue, en plein ménage dans un salon à Casablanca"
                fill
                sizes="(max-width: 1200px) 50vw, 560px"
                className="object-cover object-[center_35%]"
                priority
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#113d37]/15 via-transparent to-transparent pointer-events-none"
              />
              <div className="absolute left-[14px] bottom-[14px] z-[2] bg-white text-[#153d38] rounded-[12px] px-[12px] py-[8px] text-[12px] font-bold shadow-[0_6px_18px_rgba(11,45,38,0.2)]">
                Dès <b className="text-[17px] text-[#007d6d] font-extrabold">240 DH</b> TTC / 4 h
              </div>
            </div>

            <div className="p-[21px_24px_23px] flex flex-col flex-1">
              <div className="flex items-center gap-[8px] text-[#007d6d] font-extrabold text-[12px] tracking-[0.03em]">
                <span
                  aria-hidden="true"
                  className="bg-[#e9f7f1] w-[30px] h-[30px] grid place-items-center rounded-full text-[15px]"
                >
                  ⌂
                </span>
                <span>POUR LES PARTICULIERS</span>
              </div>

              <h2 className="text-[clamp(20px,2.2vw,29px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[11px] mb-[8px]">
                Votre maison propre, sans compliquer votre quotidien.
              </h2>

              <ul className="list-none p-0 mt-[10px] mb-[14px] grid gap-[6px] text-[13px] text-[#3f6158] flex-1">
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Même intervenante en abonnement, dans la mesure du possible</span>
                </li>
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Remplaçante dans la journée en cas d&apos;absence</span>
                </li>
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Prestations assurées en cas de casse</span>
                </li>
              </ul>

              <div className="flex items-center gap-[8px] lg:gap-[9px] flex-wrap mt-auto pt-1">
                <Link
                  href="/services/particulier/menage-standard"
                  onClick={() => {
                    onSelectAudience("part");
                    pushDataLayer({
                      event: "booking_start_click",
                      location: "hero_b2c",
                    });
                  }}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-[6px] lg:gap-[10px] min-h-[46px] lg:min-h-[48px] px-[12px] lg:px-[19px] py-[11px] lg:py-[12px] rounded-[10px] font-extrabold text-[12px] lg:text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
                >
                  <span>Réserver en ligne</span>
                  <span aria-hidden="true" className="text-[18px] lg:text-[19px] leading-none">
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
                      location: "hero_b2c",
                    })
                  }
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-[7px] lg:gap-[10px] min-h-[46px] lg:min-h-[48px] px-[12px] lg:px-[19px] py-[11px] lg:py-[12px] rounded-[10px] font-extrabold text-[12px] lg:text-[13px] bg-[#1fa855] hover:bg-[#178a45] text-white shadow-[0_7px_15px_rgba(31,168,85,0.13)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
                >
                  <WhatsAppIcon />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </article>

          {/* Card 2: Entreprises */}
          <article className="bg-white border border-[#dbeae4] shadow-[0_18px_48px_rgba(17,59,50,0.063)] overflow-hidden rounded-[22px] flex flex-col">
            <div className="h-[180px] relative overflow-hidden bg-[#d7ebe1]">
              <Image
                src={entrepriseHeroImg}
                alt="Équipe professionnelle Agence Ménage assurant l'entretien de bureaux au Maroc"
                fill
                sizes="(max-width: 1200px) 50vw, 560px"
                className="object-cover object-top"
                priority
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#113d37]/15 via-transparent to-transparent pointer-events-none"
              />
            </div>

            <div className="p-[21px_24px_23px] flex flex-col flex-1">
              <div className="flex items-center gap-[8px] text-[#007d6d] font-extrabold text-[12px] tracking-[0.03em]">
                <span
                  aria-hidden="true"
                  className="bg-[#e9f7f1] w-[30px] h-[30px] grid place-items-center rounded-full text-[15px]"
                >
                  ▤
                </span>
                <span>POUR LES ENTREPRISES</span>
              </div>

              <h2 className="text-[clamp(20px,2.2vw,29px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[11px] mb-[8px]">
                Vos locaux entretenus. Votre activité avance.
              </h2>

              <ul className="list-none p-0 mt-[10px] mb-[14px] grid gap-[6px] text-[13px] text-[#3f6158] flex-1">
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Entretien de bureaux, Gestion RH ou Gestion 360°</span>
                </li>
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Un account manager dédié et une responsable qualité</span>
                </li>
                <li className="flex items-start gap-[8px]">
                  <span aria-hidden="true" className="text-[#007d6d] font-black shrink-0">
                    ✓
                  </span>
                  <span>Swissport, Glovo, Auto Nejma nous font confiance</span>
                </li>
              </ul>

              <div className="flex items-center gap-[8px] lg:gap-[9px] flex-wrap mt-auto pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectAudience("pro");
                    onOpenB2BModal("Entretien de bureaux");
                  }}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-[6px] lg:gap-[8px] min-h-[46px] lg:min-h-[48px] px-[12px] lg:px-[19px] py-[11px] lg:py-[12px] rounded-[10px] font-extrabold text-[12px] lg:text-[13px] bg-[#123e38] hover:bg-[#0d2f2b] text-white hover:-translate-y-[1px] transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>Parler de mon projet</span>
                  <span aria-hidden="true">→</span>
                </button>

                <a
                  href={primaryPhoneHref}
                  onClick={() =>
                    pushDataLayer({
                      event: "phone_click",
                      phone_location: "hero_b2b",
                      phone_number: primaryPhone,
                    })
                  }
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-[7px] lg:gap-[10px] min-h-[46px] lg:min-h-[48px] px-[12px] lg:px-[19px] py-[11px] lg:py-[12px] rounded-[10px] font-extrabold text-[12px] lg:text-[13px] bg-white text-[#006658] border border-[#98cdc1] hover:bg-[#f4fbf8] hover:-translate-y-[1px] transition-all whitespace-nowrap"
                >
                  <PhoneIcon />
                  <span>Appeler</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
