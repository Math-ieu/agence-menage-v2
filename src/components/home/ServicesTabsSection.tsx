"use client";

import React from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer, type AudienceType } from "@/lib/v32-utils";

interface ServicesTabsSectionProps {
  audience: AudienceType;
  onSelectAudience: (audience: AudienceType) => void;
  onOpenB2BModal: (service?: string) => void;
}

export default function ServicesTabsSection({
  audience,
  onSelectAudience,
  onOpenB2BModal,
}: ServicesTabsSectionProps) {
  const { config } = useSiteConfig();
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waQuestionHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question."
  );

  const isPro = audience === "pro";

  return (
    <section
      id="services"
      className="py-[56px] md:py-[88px] bg-[#f7faf9] relative"
    >
      {/* Anchor compatibility with existing Footer link /#services-particuliers */}
      <span id="services-particuliers" className="sr-only" aria-hidden="true" />

      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        {/* Section Head */}
        <div className="flex justify-between items-end gap-[20px] mb-[20px] md:mb-[30px]">
          <div>
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
              NOS SERVICES
            </span>
            <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
              Quel service recherchez-vous ?
            </h2>
            <p className="text-[12px] md:text-[15px] text-[#648079] max-w-[590px] leading-[1.6] m-0">
              Choisissez votre catégorie : réservation directe pour la maison, devis sur mesure pour l&apos;entreprise.
            </p>
          </div>

          <div className="hidden md:block text-[12px] text-[#648079] max-w-[250px] text-right leading-[1.5]">
            Une question avant de choisir ?{" "}
            <a
              href={waQuestionHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushDataLayer({
                  event: "whatsapp_click",
                  location: "services",
                })
              }
              className="text-[#137a3e] font-extrabold hover:underline"
            >
              Écrivez-nous sur WhatsApp →
            </a>
          </div>
        </div>

        {/* Audience Tabs */}
        <div
          role="tablist"
          aria-label="Choisir une clientèle"
          className="flex md:inline-flex w-full md:w-auto bg-[#eef4f1] border border-[#dceae3] p-[5px] rounded-[12px] gap-[4px] mb-[26px]"
        >
          <button
            id="partTab"
            type="button"
            role="tab"
            aria-controls="partPanel"
            aria-selected={!isPro}
            onClick={() => onSelectAudience("part")}
            className={[
              "flex-1 md:flex-none rounded-[9px] py-[11px] px-[8px] md:px-[21px] font-extrabold text-[12px] md:text-[13px] transition-all cursor-pointer",
              !isPro
                ? "bg-[#007d6d] text-white shadow-[0_4px_12px_rgba(0,124,107,0.15)]"
                : "bg-transparent text-[#55766d] hover:text-[#153d38]",
            ].join(" ")}
          >
            ⌂ Particuliers
          </button>

          <button
            id="proTab"
            type="button"
            role="tab"
            aria-controls="proPanel"
            aria-selected={isPro}
            onClick={() => onSelectAudience("pro")}
            className={[
              "flex-1 md:flex-none rounded-[9px] py-[11px] px-[8px] md:px-[21px] font-extrabold text-[12px] md:text-[13px] transition-all cursor-pointer",
              isPro
                ? "bg-[#007d6d] text-white shadow-[0_4px_12px_rgba(0,124,107,0.15)]"
                : "bg-transparent text-[#55766d] hover:text-[#153d38]",
            ].join(" ")}
          >
            ▤ Entreprises
          </button>
        </div>

        {/* Particuliers / Entreprises Tab Panel */}
        {!isPro ? (
          <div
            id="partPanel"
            role="tabpanel"
            aria-labelledby="partTab"
            className="grid grid-cols-2 lg:grid-cols-4 gap-[10px] sm:gap-[16px]"
          >
            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                🧹
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Le plus demandé
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Ménage standard
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                L&apos;entretien courant de votre logement, une fois ou en abonnement.
              </p>
              <div className="text-[12px] md:text-[13px] font-extrabold text-[#007d6d] mt-[8px]">
                Dès 240 DH TTC / 4 h
              </div>
              <div className="mt-[3px] text-[#648079] text-[10px]">
                1 intervenante · produits en option
              </div>
              <Link
                href="/services/particulier/menage-standard"
                onClick={() =>
                  pushDataLayer({
                    event: "booking_start_click",
                    location: "services_card_standard",
                  })
                }
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] transition-colors"
              >
                <span>Voir les prix et réserver</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </Link>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                ✨
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Nettoyage en profondeur
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Grand ménage
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Avant une fête, un déménagement ou simplement pour tout remettre à neuf.
              </p>
              <Link
                href="/services/particulier/grand-menage"
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] transition-colors"
              >
                <span>Découvrir le service</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </Link>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                🛏️
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Locations courte durée
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Ménage Airbnb
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Ménage et préparation entre deux séjours. Déjà +10 conciergeries clientes.
              </p>
              <span className="text-[11px] md:text-[12px] text-[#3f6158] bg-[#eef8f3] rounded-[8px] px-[9px] py-[6px] mt-[10px] inline-block leading-[1.35]">
                Particulier ou conciergerie multi-logements
              </span>
              <Link
                href="/services/menage-airbnb"
                className="text-[#007d6d] hover:text-[#006658] pt-[12px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] transition-colors"
              >
                <span>Voir l&apos;offre Airbnb</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </Link>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                🏗️
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Après travaux
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Fin de chantier
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Poussière, traces de peinture, vitres : on rend le logement habitable.
              </p>
              <Link
                href="/services/particulier/menage-fin-chantier"
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] transition-colors"
              >
                <span>Demander une évaluation</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </Link>
            </article>
          </div>
        ) : (
          <div
            id="proPanel"
            role="tabpanel"
            aria-labelledby="proTab"
            className="grid grid-cols-2 lg:grid-cols-4 gap-[10px] sm:gap-[16px]"
          >
            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                🏢
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Entretien régulier
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Bureaux et locaux
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Des passages organisés selon vos horaires, vos surfaces et vos zones à entretenir.
              </p>
              <button
                type="button"
                onClick={() => {
                  pushDataLayer({
                    event: "b2b_service_interest",
                    service: "Entretien de bureaux",
                  });
                  onOpenB2BModal("Entretien de bureaux");
                }}
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] bg-transparent border-0 cursor-pointer"
              >
                <span>Demander un devis</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </button>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                👥
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Personnel dédié
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Gestion RH
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Nous recrutons, gérons et suivons votre personnel de propreté. Vous gardez le contrôle du site.
              </p>
              <button
                type="button"
                onClick={() => {
                  pushDataLayer({
                    event: "b2b_service_interest",
                    service: "Gestion RH",
                  });
                  onOpenB2BModal("Gestion RH");
                }}
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] bg-transparent border-0 cursor-pointer"
              >
                <span>Étudier la formule</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </button>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                ⚙️
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Clé en main
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Gestion 360°
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Équipes, produits, matériel et contrôle qualité : vous n&apos;avez plus rien à gérer.
              </p>
              <button
                type="button"
                onClick={() => {
                  pushDataLayer({
                    event: "b2b_service_interest",
                    service: "Gestion intégrale 360°",
                  });
                  onOpenB2BModal("Gestion intégrale 360°");
                }}
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] bg-transparent border-0 cursor-pointer"
              >
                <span>Étudier la formule</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </button>
            </article>

            <article className="border border-[#dbeae4] bg-white rounded-[14px] md:rounded-[18px] p-[15px_13px] md:p-[20px] flex flex-col min-h-[248px] md:min-h-[270px] shadow-[0_7px_24px_rgba(34,75,66,0.03)] hover:-translate-y-[2px] hover:shadow-[0_18px_48px_rgba(17,59,50,0.063)] transition-all">
              <div className="text-[24px] md:text-[28px] mb-[12px] md:mb-[18px] leading-none">
                🏗️
              </div>
              <span className="text-[10px] font-extrabold text-[#007d6d] tracking-[0.07em] uppercase">
                Sites professionnels
              </span>
              <h3 className="text-[16px] md:text-[18px] font-extrabold text-[#153d38] tracking-[-0.03em] leading-[1.15] mt-[7px] mb-[9px]">
                Fin de chantier
              </h3>
              <p className="text-[#648079] text-[11px] md:text-[12px] leading-[1.5] m-0 flex-1">
                Remise en propreté adaptée au chantier, aux délais et aux exigences du site.
              </p>
              <button
                type="button"
                onClick={() => {
                  pushDataLayer({
                    event: "b2b_service_interest",
                    service: "Fin de chantier entreprises",
                  });
                  onOpenB2BModal("Fin de chantier entreprises");
                }}
                className="text-[#007d6d] hover:text-[#006658] pt-[15px] inline-flex items-center font-extrabold text-[11px] md:text-[12px] self-start gap-[7px] bg-transparent border-0 cursor-pointer"
              >
                <span>Parler de votre projet</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  →
                </span>
              </button>
            </article>
          </div>
        )}

        {/* Footer notes below grids */}
        {!isPro ? (
          <p
            id="partMore"
            className="text-[12px] text-[#56766c] mt-[23px] leading-[1.8] flex flex-wrap items-center gap-y-2"
          >
            <span>
              Aussi disponibles :{" "}
              <Link
                href="/services/particulier/menage-post-sinistre"
                className="underline decoration-[#98cdc1] underline-offset-2 text-[#153d38] hover:text-[#007d6d] font-semibold"
              >
                nettoyage après sinistre
              </Link>
              ,{" "}
              <Link
                href="/services/particulier/garde-malade"
                className="underline decoration-[#98cdc1] underline-offset-2 text-[#153d38] hover:text-[#007d6d] font-semibold"
              >
                garde-malade et auxiliaire de vie
              </Link>
              .
            </span>
            <a
              href={waQuestionHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushDataLayer({
                  event: "whatsapp_click",
                  location: "autres_services",
                })
              }
              className="inline-flex items-center justify-center min-h-[32px] px-[10px] py-[6px] text-[11px] font-extrabold rounded-[10px] bg-[#e5f3ee] text-[#006658] hover:bg-[#d7eee6] transition-colors sm:ml-[7px] whitespace-nowrap"
            >
              Demander sur WhatsApp →
            </a>
          </p>
        ) : (
          <p
            id="proMore"
            className="text-[12px] text-[#56766c] mt-[23px] leading-[1.8] flex flex-wrap items-center gap-2"
          >
            <span>Plusieurs sites ou plusieurs villes ?</span>
            <button
              type="button"
              onClick={() => onOpenB2BModal("Entretien de bureaux")}
              className="inline-flex items-center justify-center min-h-[32px] px-[10px] py-[6px] text-[11px] font-extrabold rounded-[10px] bg-[#e5f3ee] text-[#006658] hover:bg-[#d7eee6] transition-colors whitespace-nowrap cursor-pointer"
            >
              Parlons de votre besoin →
            </button>
            <Link
              href="/entreprise"
              className="text-[#007d6d] font-extrabold text-[12px] hover:underline ml-1 whitespace-nowrap"
            >
              Voir la page Entreprises →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
