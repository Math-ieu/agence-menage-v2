"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BedDouble,
  Building2,
  Check,
  ClipboardCheck,
  HardHat,
  HeartHandshake,
  Home,
  Layers,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";
import "@/styles/base.css";
import "@/styles/home.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileStickyBar from "@/components/home/MobileStickyBar";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import {
  appendPromoCodeToUrl,
  GOOGLE_REVIEWS_URL,
  isBlockedDemoPromoCode,
  type AudienceType,
} from "@/lib/v32-utils";
import { trackBookingStart, trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";
import {
  DEFAULT_KEY_FIGURES,
  DEFAULT_KEY_FIGURES_PERIOD,
  OFFICIAL_CASA_ADDRESS,
} from "@/lib/site-config";

const CLIENT_REFS = [
  {
    name: "Auto Nejma",
    sector: "Distribution automobile",
    logo: "/assets/logos-clients/auto-nejma.png",
  },
  {
    name: "Swissport Maroc",
    sector: "Services aéroportuaires",
    logo: "/assets/logos-clients/swissport.png",
  },
  {
    name: "Glovo Maroc",
    sector: "Livraison et services numériques",
    logo: "/assets/logos-clients/glovo.png",
  },
  {
    name: "Domaine Rosaroum",
    sector: "Hôtellerie et tourisme",
    logo: "/assets/logos-clients/domaine-rosaroum.png",
  },
  {
    name: "SUPEQUIP",
    sector: "Équipement hôtelier et restauration",
    logo: "/assets/logos-clients/supequip.png",
  },
  {
    name: "ASFOEX Logistics",
    sector: "Transport et logistique",
    logo: "/assets/logos-clients/asfoex.png",
  },
] as const;

const WhatsAppSvg = () => (
  <svg aria-hidden="true" className="ic-wa" viewBox="0 0 24 24">
    <path
      d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"
      fill="currentColor"
    />
  </svg>
);

const PhoneSvg = () => (
  <svg aria-hidden="true" className="ic-tel" viewBox="0 0 24 24">
    <path
      d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

function HomeSearchParamsSync({
  onAudienceChange,
}: {
  onAudienceChange: (next: AudienceType) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const param = searchParams.get("audience") || searchParams.get("univers");
    if (param === "pro" || param === "entreprise" || param === "entreprises") {
      onAudienceChange("pro");
    } else if (param === "part" || param === "particulier" || param === "particuliers") {
      onAudienceChange("part");
    }
  }, [searchParams, onAudienceChange]);

  return null;
}

export default function HomeClient() {
  const { config } = useSiteConfig();

  const [audience, setAudience] = useState<AudienceType>("part");

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const fixePhone = config.phone_fixe || "05 22 20 02 39";
  const fixePhoneHref = `tel:${config.phone_fixe_intl || "+212522200239"}`;
  const waDisplay = config.phone_mobile_2 || "06 64 33 14 63";
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;

  const waReserveHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je souhaite réserver un ménage à domicile."
  );
  const waQuestionHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question sur vos services."
  );

  const promoBanner =
    config.active_promo_banner &&
    config.active_promo_banner.code &&
    !isBlockedDemoPromoCode(config.active_promo_banner.code)
      ? config.active_promo_banner
      : null;

  return (
    <>
    <div className="rc3-page rc3-home">
      <Header />

      <main id="main-content" style={{ flex: 1 }}>
        {promoBanner && (
          <div
            role="region"
            aria-label="Offre promotionnelle en cours"
            style={{
              background: "#075c51",
              color: "#ffffff",
              padding: "10px 16px",
              fontSize: 13,
              lineHeight: 1.45,
            }}
          >
            <div
              className="wrap"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px 14px",
                textAlign: "center",
              }}
            >
              {promoBanner.label && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.16)",
                    padding: "2px 8px",
                    borderRadius: 99,
                    fontWeight: 700,
                    fontSize: 11.5,
                  }}
                >
                  {promoBanner.label}
                </span>
              )}
              <span>
                {promoBanner.text || "Offre spéciale disponible avec le code"}{" "}
                <strong
                  style={{
                    background: "#ffffff",
                    color: "#075c51",
                    padding: "2px 8px",
                    borderRadius: 6,
                    fontWeight: 800,
                    marginInlineStart: 4,
                  }}
                >
                  {promoBanner.code}
                </strong>
              </span>
              {promoBanner.cta_label && (
                <Link
                  href={appendPromoCodeToUrl(promoBanner.target_url, promoBanner.code)}
                  style={{
                    color: "#9ce7ce",
                    fontWeight: 700,
                    textDecoration: "underline",
                  }}
                >
                  {promoBanner.cta_label} →
                </Link>
              )}
            </div>
          </div>
        )}
        <div id="accueil" />
        {/* 1. HERO */}
        <section className="hero">
          <div className="wrap">
            <div className="heroIntro">
              <span className="eyebrow">
                CASABLANCA · RABAT · MARRAKECH · PARTICULIERS ET ENTREPRISES
              </span>
              <h1>Votre ménage professionnel, en toute confiance.</h1>
              <p>
                Votre intervenante habituelle privilégiée en abonnement, remplacement prioritaire et
                assurance casse. À Casablanca, Rabat et Marrakech, pour les services disponibles.
              </p>

              <div className="ratingLine">
                <a aria-label="4,7/5 · 41 avis Google — lire les avis" href="#avis">
                  <span aria-hidden="true" className="stars">
                    ★★★★★
                  </span>{" "}
                  <strong>4,7/5</strong> · 41 avis Google
                </a>
                <span className="sep" />
                <span>
                  <strong>240 DH</strong> · 4 h · 1 intervenante
                </span>
                <span className="sep hideM" />
                <span className="hideM">
                  <strong>2 bureaux</strong> · Casablanca et Rabat
                </span>
              </div>

              {/* Mobile 2-card Gateway */}
              <div aria-label="Choisir votre besoin" className="mobile-gateway">
                <Link
                  className="gateway-card"
                  href="/services/particulier/menage-standard"
                  onClick={() => {
                    setAudience("part");
                    trackBookingStart("menage-standard", "part");
                  }}
                >
                  <span className="gateway-icon" aria-hidden="true">
                    <Home size={22} strokeWidth={2} />
                  </span>
                  <strong>Pour ma maison</strong>
                  <span>Réserver un ménage</span>
                  <b>Dès 240 DH</b>
                  <em>
                    Réserver <span aria-hidden="true">→</span>
                  </em>
                </Link>

                <Link
                  className="gateway-card pro"
                  href="/entreprise"
                  onClick={() => setAudience("pro")}
                >
                  <span className="gateway-icon" aria-hidden="true">
                    <Building2 size={22} strokeWidth={2} />
                  </span>
                  <strong>Pour mon entreprise</strong>
                  <span>Personnel dédié · Entretien · Clé en main</span>
                  <b>Sur devis</b>
                  <em>
                    Nos solutions <span aria-hidden="true">→</span>
                  </em>
                </Link>
              </div>

              <div className="mobile-micro-help">
                <a
                  href={waQuestionHref}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => trackWhatsappClick("hero_assistance", "particulier")}
                >
                  Une question ? Parler à notre équipe sur WhatsApp ↗
                </a>
              </div>
            </div>

            {/* Desktop 2 Audience Cards */}
            <div className="heroGrid">
              <article className="audience">
                <div className="audiencePhoto">
                  <picture>
                    <source
                      media="(max-width: 750px)"
                      srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    />
                    <source
                      type="image/avif"
                      srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                      sizes="(max-width: 768px) 92vw, 520px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                      sizes="(max-width: 768px) 92vw, 520px"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt="Intervenante Agence Ménage en tenue, en plein ménage dans un salon à Casablanca"
                      src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                      width={800}
                      height={459}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                  <div className="priceBadge">
                    Dès <b>240 DH</b> / 4 h
                  </div>
                </div>
                <div className="audienceBody">
                  <div className="audienceLabel">
                    <span className="circleIcon" aria-hidden="true">
                      <Home size={15} strokeWidth={2} />
                    </span>{" "}
                    POUR LES PARTICULIERS
                  </div>
                  <h2>Votre maison propre, sans compliquer votre quotidien.</h2>
                  <ul className="audienceChecks">
                    <li>Même intervenante en abonnement, dans la mesure du possible</li>
                    <li>Remplacement prioritaire le jour même</li>
                    <li>Assurance contre la casse</li>
                  </ul>
                  <div className="audienceLink">
                    <Link
                      className="btn primary"
                      href="/services/particulier/menage-standard"
                      onClick={() => trackBookingStart("menage-standard", "part")}
                    >
                      Réserver en ligne <span className="arrow">→</span>
                    </Link>
                    <a
                      className="btn wa"
                      href={waReserveHref}
                      rel="noopener noreferrer"
                      target="_blank"
                      onClick={() => trackWhatsappClick("hero_b2c", "particulier")}
                    >
                      <WhatsAppSvg /> WhatsApp
                    </a>
                  </div>
                </div>
              </article>

              <article className="audience">
                <div className="audiencePhoto">
                  <picture>
                    <source
                      media="(max-width: 750px)"
                      srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    />
                    <source
                      type="image/avif"
                      srcSet="/assets/embedded/47003573bfa53fa5d416-480w.avif 480w, /assets/embedded/47003573bfa53fa5d416-800w.avif 800w"
                      sizes="(max-width: 768px) 92vw, 520px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/assets/embedded/47003573bfa53fa5d416-480w.webp 480w, /assets/embedded/47003573bfa53fa5d416-800w.webp 800w"
                      sizes="(max-width: 768px) 92vw, 520px"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt="Équipe de nettoyage en tenue, illustration issue de notre présentation professionnelle"
                      src="/assets/embedded/47003573bfa53fa5d416-800w.webp"
                      width={800}
                      height={1121}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                </div>
                <div className="audienceBody">
                  <div className="audienceLabel">
                    <span className="circleIcon" aria-hidden="true">
                      <Building2 size={15} strokeWidth={2} />
                    </span>{" "}
                    POUR LES ENTREPRISES
                  </div>
                  <h2>Vos locaux entretenus. Votre activité avance.</h2>
                  <ul className="audienceChecks">
                    <li>Entretien de bureaux, Personnel de ménage dédié ou Nettoyage clé en main</li>
                    <li>Un interlocuteur et un suivi adaptés à votre formule</li>
                    <li>Swissport, Glovo, Auto Nejma nous font confiance</li>
                  </ul>
                  <div className="audienceLink">
                    <Link className="btn dark" href="/entreprise#devis">
                      Parler de mon projet →
                    </Link>
                    <a
                      className="btn outline"
                      href={primaryPhoneHref}
                      onClick={() => trackPhoneClick("hero_b2b")}
                    >
                      <PhoneSvg /> Appeler
                    </a>
                  </div>
                </div>
              </article>
            </div>

            {/* Aide au choix de prestation */}
            <details className="am-choice" id="aide-choix">
              <summary>
                Je ne sais pas quelle prestation choisir{" "}
                <span aria-hidden="true" className="am-choice-chevron">
                  ⌄
                </span>
              </summary>
              <div className="am-choice-body">
                <h2>Que souhaitez-vous faire ?</h2>
                <p>
                  Choisissez la situation qui vous correspond. Vous pourrez consulter les détails et
                  les tarifs sans donner vos coordonnées.
                </p>
                <ul>
                  <li>
                    <Link href="/services/particulier/menage-standard">
                      <span>
                        Entretenir mon logement, une fois ou régulièrement
                        <strong>Ménage standard</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/particulier/grand-menage">
                      <span>
                        Nettoyer mon logement en profondeur<strong>Grand ménage</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/particulier/menage-fin-chantier">
                      <span>
                        Nettoyer après des travaux chez moi
                        <strong>Fin de chantier particuliers</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/menage-airbnb">
                      <span>
                        Préparer une location entre deux voyageurs<strong>Ménage Airbnb</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/particulier/menage-post-sinistre">
                      <span>
                        Nettoyer mon logement après un dégât des eaux ou un incendie
                        <strong>Nettoyage post-sinistre</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/entreprise">
                      <span>
                        Entretenir mes locaux professionnels<strong>Solutions entreprises</strong>
                      </span>
                      <span aria-hidden="true" className="am-choice-arrow">
                        →
                      </span>
                    </Link>
                  </li>
                </ul>
                <div className="am-choice-help">
                  <strong>Vous hésitez encore ?</strong>
                  <p>Notre équipe peut vous aider à choisir.</p>
                  <a href={primaryPhoneHref} onClick={() => trackPhoneClick("choice_helper")}>
                    Appeler notre équipe
                  </a>
                  <Link href="/contact">Nous contacter</Link>
                </div>
              </div>
            </details>
          </div>
        </section>

        {/* 2. STATS BAND (R-02 / A09 : 5 chiffres clés validés, administrables back-office) */}
        <div className="statsBand">
          <div className="wrap">
            <div className="statsGrid">
              {(Array.isArray(config.key_figures) && config.key_figures.length > 0
                ? config.key_figures
                : DEFAULT_KEY_FIGURES
              ).map((item) => (
                <div key={item.key || item.label} className="stat">
                  <b>{item.value}</b>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <p
              style={{
                textAlign: "right",
                fontSize: 11.5,
                color: "#6b827b",
                margin: "0 0 8px",
              }}
            >
              Chiffres clés · {config.key_figures_period || DEFAULT_KEY_FIGURES_PERIOD}
            </p>
          </div>
        </div>

        {/* 3. ENGAGEMENTS */}
        <section className="section splitFeature" id="engagements">
          <div className="wrap whyGrid">
            <div className="whyText">
              <span className="eyebrow">POURQUOI AGENCE MÉNAGE</span>
              <h2>Ce qui change quand vous passez par nous.</h2>
              <p>
                Une équipe sélectionne les intervenantes, organise votre prestation et vous
                accompagne selon la formule choisie.
              </p>
              <a
                className="btn wa"
                href={waQuestionHref}
                rel="noopener noreferrer"
                target="_blank"
                onClick={() => trackWhatsappClick("pourquoi", "particulier")}
              >
                <WhatsAppSvg /> Poser une question
              </a>
            </div>
            <div className="whyBoxes">
              <article className="whyBox">
                <div className="ic" aria-hidden="true">
                  <HeartHandshake size={22} strokeWidth={2} />
                </div>
                <h3>Votre intervenante habituelle</h3>
                <p>En abonnement, nous privilégions la même intervenante, dans la mesure du possible.</p>
              </article>
              <article className="whyBox">
                <div className="ic" aria-hidden="true">
                  <UserCheck size={22} strokeWidth={2} />
                </div>
                <h3>Une équipe qui suit</h3>
                <p>Un suivi adapté à la prestation et à la formule choisie.</p>
              </article>
              <article className="whyBox">
                <div className="ic" aria-hidden="true">
                  <ClipboardCheck size={22} strokeWidth={2} />
                </div>
                <h3>Des prix clairs</h3>
                <p>Tarif affiché en ligne. Options et frais de zone indiqués avant validation.</p>
              </article>
              <article className="whyBox">
                <div className="ic" aria-hidden="true">
                  <RefreshCw size={22} strokeWidth={2} />
                </div>
                <h3>Remplacement prioritaire</h3>
                <p>
                  Priorité au remplacement le jour même, selon les disponibilités, ou proposition
                  d’un autre créneau.
                </p>
              </article>
              <article className="whyBox">
                <div className="ic" aria-hidden="true">
                  <ShieldCheck size={22} strokeWidth={2} />
                </div>
                <h3>Assurance casse</h3>
                <p>
                  Une assurance spécifique contre la casse, selon les garanties et exclusions du
                  contrat.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 4. SERVICES TABS */}
        <section className="section" id="services">
          <div className="wrap">
            <div className="sectionHead">
              <div>
                <span className="eyebrow">NOS SERVICES</span>
                <h2>Quel service recherchez-vous ?</h2>
                <p>Choisissez votre prestation, configurez votre ménage ou demandez un devis.</p>
              </div>
              <div className="sideNote">
                Une question avant de choisir ?{" "}
                <a
                  href={waQuestionHref}
                  rel="noopener noreferrer"
                  style={{ color: "#137a3e", fontWeight: 800 }}
                  target="_blank"
                  onClick={() => trackWhatsappClick("services", audience === "pro" ? "entreprise" : "particulier")}
                >
                  Écrivez-nous sur WhatsApp →
                </a>
              </div>
            </div>

            <div aria-label="Choisir une clientèle" className="tabs" role="tablist">
              <button
                type="button"
                aria-controls="partPanel"
                aria-selected={audience === "part"}
                className="tab"
                id="partTab"
                role="tab"
                onClick={() => setAudience("part")}
              >
                <Home size={16} strokeWidth={2} aria-hidden="true" />
                <span>Particuliers</span>
              </button>
              <button
                type="button"
                aria-controls="proPanel"
                aria-selected={audience === "pro"}
                className="tab"
                id="proTab"
                role="tab"
                onClick={() => setAudience("pro")}
              >
                <Building2 size={16} strokeWidth={2} aria-hidden="true" />
                <span>Entreprises</span>
              </button>
            </div>

            {audience === "part" ? (
              <>
                <div aria-labelledby="partTab" className="serviceGrid" id="partPanel" role="tabpanel">
                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Home size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Le plus demandé</span>
                    <h3>Ménage standard</h3>
                    <p>
                      L&apos;entretien courant de votre logement, une fois ou en abonnement. Sans
                      engagement au-delà du mois souscrit.
                    </p>
                    <div className="svPrice">Dès 240 DH / 4 h</div>
                    <div className="subprice">1 intervenante · produits en option</div>
                    <Link
                      className="link"
                      href="/services/particulier/menage-standard"
                      onClick={() => trackBookingStart("menage-standard", "part")}
                    >
                      Voir les prix et réserver <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Sparkles size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Nettoyage en profondeur</span>
                    <h3>Grand ménage</h3>
                    <p>Pour un nettoyage approfondi, réalisé en équipe.</p>
                    <Link className="link" href="/services/particulier/grand-menage">
                      Découvrir le service <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <BedDouble size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Locations courte durée</span>
                    <h3>Ménage Airbnb</h3>
                    <p>Ménage et préparation entre deux séjours.</p>
                    <span className="svcNote">Particulier ou conciergerie multi-logements</span>
                    <Link className="link" href="/services/menage-airbnb">
                      Voir l&apos;offre Airbnb <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <HardHat size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Après travaux</span>
                    <h3>Fin de chantier</h3>
                    <p>Remise en propreté après travaux, selon l’état du chantier.</p>
                    <Link className="link" href="/services/particulier/menage-fin-chantier">
                      Demander une évaluation <span className="arrow">→</span>
                    </Link>
                  </article>
                </div>

                <p className="servicesMore">
                  <strong>Le ménage régulier, à prix avantageux.</strong>{" "}
                  <Link
                    className="btn soft"
                    href="/services/particulier/menage-standard?mode=abonnement"
                    style={{ minHeight: 36, padding: "6px 12px", fontSize: 12, marginLeft: 6 }}
                  >
                    Découvrir l’abonnement →
                  </Link>{" "}
                  ·{" "}
                  <Link
                    href="/services/particulier/menage-post-sinistre"
                    style={{ textDecoration: "underline", fontWeight: 700 }}
                  >
                    Nettoyage post-sinistre
                  </Link>
                </p>
              </>
            ) : (
              <>
                <div aria-labelledby="proTab" className="serviceGrid" id="proPanel" role="tabpanel">
                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Building2 size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Entretien régulier</span>
                    <h3>Bureaux et locaux</h3>
                    <p>
                      Des passages organisés selon vos horaires, vos surfaces et vos zones à
                      entretenir.
                    </p>
                    <Link className="link" href="/services/entreprise/menage-bureaux#reservation">
                      Demander un devis <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Users size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Personnel &amp; organisation</span>
                    <h3>Personnel de ménage dédié</h3>
                    <p>
                      Nous recrutons, gérons et suivons votre personnel de propreté. Vous gardez le
                      contrôle du site.
                    </p>
                    <Link className="link" href="/services/entreprise/gestion-rh#devis">
                      Étudier la formule <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Layers size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Solution intégrale</span>
                    <h3>Nettoyage clé en main</h3>
                    <p>Équipes, produits, matériel et contrôle qualité selon votre contrat.</p>
                    <Link className="link" href="/services/entreprise/gestion-360#devis">
                      Étudier la formule <span className="arrow">→</span>
                    </Link>
                  </article>

                  <article className="svc">
                    <div className="svIcon" aria-hidden="true">
                      <Wrench size={20} strokeWidth={2} />
                    </div>
                    <span className="svMeta">Sites professionnels</span>
                    <h3>Fin de chantier</h3>
                    <p>
                      Remise en propreté adaptée au chantier, aux délais et aux exigences du site.
                    </p>
                    <Link className="link" href="/services/entreprise/menage-fin-chantier#devis">
                      Parler de votre projet <span className="arrow">→</span>
                    </Link>
                  </article>
                </div>

                <p className="servicesMore">
                  Plusieurs sites ou plusieurs villes ?{" "}
                  <Link
                    className="btn soft"
                    href="/entreprise#devis"
                    style={{ minHeight: 32, padding: "6px 10px", fontSize: 11, marginLeft: 7 }}
                  >
                    Parlons de votre besoin →
                  </Link>
                </p>
              </>
            )}
          </div>
        </section>

        {/* 5. COMMENT ÇA MARCHE */}
        <section className="section work" id="fonctionnement">
          <div className="wrap">
            <div className="sectionHead">
              <div>
                <span className="eyebrow">SIMPLE ET RAPIDE</span>
                <h2>Comment ça marche ?</h2>
                <p>En ligne, par WhatsApp ou par téléphone : comme vous préférez.</p>
              </div>
            </div>
            <div className="workGrid">
              <article className="workCard">
                <div className="workTop">
                  <h3>Pour votre maison</h3>
                  <span>RÉSERVATION</span>
                </div>
                <div className="workSteps">
                  <div className="step">
                    <div className="stepNum">1</div>
                    <strong>Choisissez</strong>
                    <p>Service, durée, date et nombre d&apos;intervenantes.</p>
                  </div>
                  <div className="step">
                    <div className="stepNum">2</div>
                    <strong>On vous rappelle</strong>
                    <p>Nous confirmons le créneau et votre intervenante.</p>
                  </div>
                  <div className="step">
                    <div className="stepNum">3</div>
                    <strong>C&apos;est propre</strong>
                    <p>Vous payez en espèces, par virement bancaire ou par chèque.</p>
                  </div>
                </div>
                <div className="audienceLink">
                  <Link
                    className="btn primary"
                    href="/services/particulier/menage-standard"
                    onClick={() => trackBookingStart("menage-standard", "part")}
                  >
                    Réserver mon ménage <span className="arrow">→</span>
                  </Link>
                  <a
                    className="btn waOutline"
                    href={waReserveHref}
                    rel="noopener noreferrer"
                    target="_blank"
                    onClick={() => trackWhatsappClick("comment_b2c", "particulier")}
                  >
                    <WhatsAppSvg /> Par WhatsApp
                  </a>
                </div>
              </article>

              <article className="workCard pro">
                <div className="workTop">
                  <h3>Pour votre entreprise</h3>
                  <span>ÉTUDE ET DEVIS</span>
                </div>
                <div className="workSteps">
                  <div className="step">
                    <div className="stepNum">1</div>
                    <strong>Présentez</strong>
                    <p>Vos sites, surfaces, horaires et contraintes.</p>
                  </div>
                  <div className="step">
                    <div className="stepNum">2</div>
                    <strong>Échangeons</strong>
                    <p>Votre account manager précise le besoin avec vous.</p>
                  </div>
                  <div className="step">
                    <div className="stepNum">3</div>
                    <strong>Démarrons</strong>
                    <p>Proposition claire, puis mise en place et suivi qualité.</p>
                  </div>
                </div>
                <div className="audienceLink">
                  <Link className="btn dark" href="/entreprise#devis">
                    Demander un devis <span className="arrow">→</span>
                  </Link>
                  <a
                    className="btn outline"
                    href={primaryPhoneHref}
                    onClick={() => trackPhoneClick("comment_b2b")}
                  >
                    <PhoneSvg /> {primaryPhone}
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 6. AVIS CLIENTS GOOGLE */}
        <section className="reviews" id="avis">
          <div className="wrap">
            <div className="reviewsHead">
              <div>
                <span className="eyebrow">AVIS CLIENTS</span>
                <h2>Ce que disent nos clients.</h2>
                <p className="subline">Des avis publiés sur Google par de vrais clients.</p>
              </div>
              <a
                className="gScore"
                href={GOOGLE_REVIEWS_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="big">4,7</span>
                <span>
                  <span className="stars">★★★★★</span>
                  <small>41 avis sur Google</small>
                  <small style={{ color: "var(--green)", fontWeight: 800 }}>
                    Lire tous les avis →
                  </small>
                </span>
              </a>
            </div>

            <div className="reviewGrid v31">
              <figure className="reviewCard real">
                <span aria-label="5 étoiles sur 5" className="stars">
                  ★★★★★
                </span>
                <blockquote>
                  « Les deux filles sont arrivées très ponctuellement… J&apos;ai particulièrement
                  apprécié le fait qu&apos;elles demandent toujours avant de déplacer quelque chose.
                  Le résultat est impeccable, tout est super propre, jusque dans les détails ! »
                </blockquote>
                <figcaption>
                  <b>Fatima Ezzahra L.</b> · Grand ménage · Avis Google
                </figcaption>
              </figure>

              <figure className="reviewCard real">
                <span aria-label="5 étoiles sur 5" className="stars">
                  ★★★★★
                </span>
                <blockquote>
                  « Excellent service de ménage ! Équipe professionnelle, ponctuelle et minutieuse.
                  Je recommande vivement. Merci pour votre sérieux. »
                </blockquote>
                <figcaption>
                  <b>Mehdi E.</b> · Avis Google
                </figcaption>
              </figure>

              <figure className="reviewCard real">
                <span aria-label="5 étoiles sur 5" className="stars">
                  ★★★★★
                </span>
                <blockquote>
                  « Je recommande vivement votre service. L&apos;intervenante était ponctuelle,
                  professionnelle et a fait un excellent travail. Tout était impeccable. Je referai
                  appel à vous et je vous recommanderai. »
                </blockquote>
                <figcaption>
                  <b>Yas Y.</b> · Avis Google · <i>traduit de l&apos;anglais</i>
                </figcaption>
              </figure>
            </div>

            <div className="reviewMore">
              <a
                className="btn outline"
                href={GOOGLE_REVIEWS_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                Lire les avis sur Google ↗
              </a>
            </div>
          </div>
        </section>

        {/* 7. COMPARATIF ENTREPRISES (Gestion RH vs Gestion 360°) */}
        <section
          aria-labelledby="compare-title"
          className="section pro-comparison"
          id="solutions-entreprises"
        >
          <div className="wrap">
            <div className="pro-heading">
              <span className="eyebrow">POUR LES ENTREPRISES</span>
              <h2 id="compare-title">Deux façons de confier votre propreté à notre équipe.</h2>
              <p>
                Que vous ayez déjà votre matériel ou que vous préfériez tout externaliser, choisissez
                le niveau d&apos;accompagnement adapté.
              </p>
            </div>

            <div className="pro-cards">
              <article className="pro-plan">
                <div className="plan-top">
                  <span className="plan-symbol" aria-hidden="true">
                    <Users size={18} strokeWidth={2} />
                  </span>
                  <span className="mini-tag">Personnel &amp; organisation</span>
                </div>
                <h3>Personnel de ménage dédié</h3>
                <p>
                  Nous prenons en charge le recrutement, l&apos;administration et le suivi du
                  personnel affecté à vos locaux.
                </p>
                <ul>
                  <li>Équipes dédiées selon vos besoins</li>
                  <li>Gestion et coordination RH</li>
                  <li>Suivi de la continuité de service</li>
                </ul>
                <Link className="btn outline" href="/services/entreprise/gestion-rh#devis">
                  Étudier mon besoin →
                </Link>
              </article>

              <article className="pro-plan emphasis">
                <div className="plan-top">
                  <span className="plan-symbol" aria-hidden="true">
                    <Layers size={18} strokeWidth={2} />
                  </span>
                  <span className="mini-tag">Solution intégrale</span>
                </div>
                <h3>Nettoyage clé en main</h3>
                <p>
                  Nous organisons la propreté de bout en bout, avec les moyens humains et matériels
                  définis pour votre site.
                </p>
                <ul>
                  <li>Personnel de nettoyage</li>
                  <li>Produits et équipements prévus au contrat</li>
                  <li>Supervision et contrôle qualité</li>
                </ul>
                <Link className="btn primary" href="/services/entreprise/gestion-360#devis">
                  Demander un devis clé en main →
                </Link>
              </article>
            </div>

            <div className="visit-note">
              <MapPin size={16} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0, color: "#007e6d" }} />
              <p>
                <strong>Une visite technique si nécessaire.</strong> Un devis adapté à votre projet.{" "}
                <Link href="/contact?profil=business">Parler de votre projet →</Link>
              </p>
              <Link
                href="/entreprise#devis"
                style={{
                  color: "var(--green)",
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                Demander une visite →
              </Link>
            </div>
          </div>
        </section>

        {/* 8. RÉFÉRENCES CLIENTS */}
        <section className="reference" id="references">
          <div className="wrap">
            <div className="refHead">
              <div>
                <span className="eyebrow" style={{ color: "#9ce7ce" }}>
                  ILS NOUS FONT CONFIANCE
                </span>
                <h2>Des entreprises exigeantes, des sites suivis au quotidien.</h2>
                <p>
                  Des secteurs très différents, chacun avec ses exigences : nous adaptons nos
                  équipes à chaque site.
                </p>
              </div>
              <Link
                className="btn outline"
                href="/entreprise#devis"
                style={{ background: "transparent", color: "white", borderColor: "#6fa99b" }}
              >
                Demander un devis entreprise →
              </Link>
            </div>

            <div aria-label="Références professionnelles Agence Ménage" className="v51-refs-strip">
              {CLIENT_REFS.map((ref) => (
                <div key={ref.name} className="v51-ref-logo" title={`${ref.name} — ${ref.sector}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={`${ref.name} — ${ref.sector}`}
                    height={52}
                    loading="lazy"
                    decoding="async"
                    src={ref.logo}
                    width={140}
                  />
                </div>
              ))}
            </div>
            <p className="v51-ref-note v51-ref-note-dark">
              Références clients Agence Ménage, toutes offres confondues.
            </p>
          </div>
        </section>

        {/* 9. ÉQUIPE COMPACTE */}
        <section aria-labelledby="team-v3-title" className="section team-v3" id="equipe">
          <div className="wrap">
            <div className="team-v3-intro">
              <div>
                <span className="eyebrow">L&apos;HUMAIN DERRIÈRE VOS PRESTATIONS</span>
                <h2 id="team-v3-title">Une équipe réelle. Un suivi humain.</h2>
                <p>
                  Des personnes organisent vos interventions et assurent un suivi adapté à chaque
                  prestation.
                </p>
              </div>
              <div className="team-v3-terrain">
                <picture>
                  <source
                    media="(max-width: 360px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/avif"
                    srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                    sizes="(max-width: 760px) 160px, 240px"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                    sizes="(max-width: 760px) 160px, 240px"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt="Intervenante Agence Ménage en situation de travail"
                    src="/assets/embedded/30c8d403a78447488dd6-480w.webp"
                    width={480}
                    height={276}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <span>Nos intervenantes sur le terrain</span>
              </div>
            </div>

            <div className="team-v3-footer">
              <div className="team-v3-benefits">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Intervenantes recrutées par nous</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Suivi qualité selon la prestation</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Remplacement prioritaire</span>
                </span>
              </div>
              <Link className="btn outline" href="/a-propos#equipe">
                Découvrir notre équipe →
              </Link>
            </div>
          </div>
        </section>

        {/* 10. ZONES & BUREAUX */}
        <section className="section" id="zones">
          <div className="wrap">
            <div className="sectionHead">
              <div>
                <span className="eyebrow">NOS BUREAUX ET ZONES</span>
                <h2>Nos interventions à Casablanca, Rabat et Marrakech.</h2>
                <p>
                  Nos services locaux à Casablanca, Rabat et Marrakech. Certains projets
                  professionnels sont étudiés à l’échelle nationale.
                </p>
              </div>
            </div>

            <div className="zonesGrid">
              <article className="zone">
                <div className="zoneHead">
                  <span className="zico" aria-hidden="true">
                    <Home size={20} strokeWidth={2} />
                  </span>
                  <h3>Particuliers — Casablanca · Rabat · Marrakech</h3>
                </div>
                <p>
                  Ménage à domicile à Casablanca, Rabat et Marrakech pour les services disponibles.
                  La couverture de votre quartier et les frais éventuels sont vérifiés avant
                  confirmation.
                </p>
              </article>

              <article className="zone">
                <div className="zoneHead">
                  <span className="zico" aria-hidden="true">
                    <Building2 size={20} strokeWidth={2} />
                  </span>
                  <h3>Entreprises — projets nationaux sur étude</h3>
                </div>
                <p>
                  Personnel de ménage dédié, Nettoyage clé en main et Fin de chantier entreprises partout au Maroc, sur
                  étude. Les autres offres suivent leur couverture locale.
                </p>
              </article>
            </div>

            <details className="rc3-office-details">
              <summary>Nos adresses à Casablanca et Rabat</summary>
              <div className="offices">
                <div className="office">
                  <span className="pin" aria-hidden="true">
                    <MapPin size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <b>{config.bureau_casa_label || "Bureau Casablanca"}</b>
                    <span>
                      {config.bureau_casa_address || OFFICIAL_CASA_ADDRESS}
                    </span>
                  </div>
                </div>
                <div className="office">
                  <span className="pin" aria-hidden="true">
                    <MapPin size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <b>{config.bureau_rabat_label || "Bureau Rabat"}</b>
                    <span>
                      {config.bureau_rabat_address ||
                        "Avenue Hassan II, centre commercial Reda, porte G, appt. 49"}
                    </span>
                  </div>
                </div>
              </div>
            </details>

            {config.marrakech_status !== "hidden" && (
              <div className="marrakechNotice" id="marrakechNotice">
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={15} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>Marrakech — services disponibles</span>
                </strong>
                <span>
                  {(() => {
                    const ms = config.marrakech_services || {};
                    const hasAnyExplicit = Object.keys(ms).length > 0;
                    const std = hasAnyExplicit ? ms.menage_standard !== false : true;
                    const gm = hasAnyExplicit ? ms.grand_menage !== false : true;
                    const b2b = hasAnyExplicit ? ms.entreprises !== false : true;
                    const bnb = hasAnyExplicit ? ms.menage_airbnb !== false : true;
                    const activeList = [
                      std && "Ménage standard",
                      gm && "grand ménage",
                      b2b && "ménage de bureaux",
                      bnb && "ménage Airbnb (sans linge ni réassort)",
                    ].filter(Boolean);
                    const summary =
                      activeList.length > 0
                        ? `${activeList.join(", ")}.`
                        : "Ménage standard, grand ménage, ménage de bureaux et ménage Airbnb (sans linge ni réassort).";
                    return `${summary} Fin de chantier et post-sinistre sur étude. Prestations opérationnelles à Marrakech — notre équipe confirme votre créneau.`;
                  })()}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 11. FAQ (7 QUESTIONS EXACTES RC3) */}
        <section className="section faq" id="faq">
          <div className="wrap faqLayout">
            <div className="faqLeft">
              <span className="eyebrow">BON À SAVOIR</span>
              <h2>Vos questions, nos réponses.</h2>
              <p>Vous ne trouvez pas votre réponse ? Écrivez-nous, on vous répond directement.</p>
              <a
                className="btn wa"
                href={waQuestionHref}
                rel="noopener noreferrer"
                target="_blank"
                onClick={() => trackWhatsappClick("faq", "particulier")}
              >
                <WhatsAppSvg /> Poser ma question
              </a>
            </div>

            <div className="faqList">
              <details>
                <summary>Combien coûte un ménage à domicile ?</summary>
                <p>
                  Le ménage standard commence à 240 DH pour 4 heures (60 DH/h par intervenante),
                  hors options et éventuels frais de déplacement.{" "}
                  <Link href="/services/particulier/menage-standard" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                    Calculer mon tarif
                  </Link>
                  .
                </p>
              </details>
              <details>
                <summary>Comment réserver ?</summary>
                <p>
                  Configurez votre ménage en ligne, appelez-nous ou écrivez-nous sur WhatsApp. Notre
                  équipe confirme votre créneau avant intervention.
                </p>
              </details>
              <details>
                <summary>Comment fonctionne l’abonnement ?</summary>
                <p>
                  Choisissez votre fréquence et bénéficiez de remises sur les passages, sans
                  engagement au-delà du mois souscrit.{" "}
                  <Link href="/services/particulier/menage-standard?mode=abonnement" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                    Voir les formules
                  </Link>
                  .
                </p>
              </details>
              <details>
                <summary>Les produits ménagers sont-ils fournis ?</summary>
                <p>
                  Pour le ménage à domicile, utilisez vos produits ou choisissez notre kit en option
                  lors de la réservation.
                </p>
              </details>
              <details>
                <summary>Aurai-je toujours la même intervenante ?</summary>
                <p>
                  En abonnement, nous privilégions votre intervenante habituelle. En cas d’absence,
                  priorité au remplacement le jour même selon disponibilité, ou à un autre créneau.
                </p>
              </details>
              <details>
                <summary>Quelles sont vos garanties ?</summary>
                <p>
                  Assurance spécifique contre la casse selon le contrat. En cas de mauvaise
                  exécution imputable à notre équipe, une intervention corrective gratuite est
                  organisée selon disponibilité.{" "}
                  <Link href="/conditions-generales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                    Conditions détaillées
                  </Link>
                  .
                </p>
              </details>
              <details>
                <summary>Puis-je reporter ou annuler ?</summary>
                <p>
                  Contactez-nous au moins 24 h avant un ménage Standard, Grand Ménage ou passage
                  d’abonnement, et au moins 48 h avant une fin de chantier ou un post-sinistre
                  particuliers.{" "}
                  <Link href="/conditions-generales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                    Conditions de report, d’annulation et de remboursement
                  </Link>
                  .
                </p>
              </details>

              <p className="rc2-faqMore" style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}>
                D’autres questions (frais de déplacement, abonnement, remboursement, entreprises) ?
                Consultez la{" "}
                <Link href="/services/particulier/menage-standard#faq" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  FAQ ménage à domicile
                </Link>
                , la{" "}
                <Link href="/entreprise" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  page Entreprises
                </Link>{" "}
                ou nos{" "}
                <Link href="/conditions-generales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  conditions générales
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* 12. FINAL CTA */}
        <section className="final">
          <div className="wrap finalCard">
            <div>
              <span className="eyebrow">ON S&apos;OCCUPE DE TOUT</span>
              <h2>Prêt à confier votre ménage à une vraie équipe ?</h2>
              <p>
                Réservez en ligne en 2 minutes, écrivez-nous sur WhatsApp, ou demandez un devis pour
                vos locaux.
              </p>
              <div className="finalPhones">
                <PhoneSvg />{" "}
                <a href={primaryPhoneHref} onClick={() => trackPhoneClick("contact")}>
                  {primaryPhone}
                </a>{" "}
                · WhatsApp{" "}
                <a
                  href={waQuestionHref}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => trackWhatsappClick("contact", "particulier")}
                >
                  {waDisplay}
                </a>{" "}
                · Fixe{" "}
                <a href={fixePhoneHref} onClick={() => trackPhoneClick("contact_fixe")}>
                  {fixePhone}
                </a>
              </div>
            </div>
            <div className="finalBtns">
              <Link
                className="btn primary"
                href="/services/particulier/menage-standard"
                onClick={() => trackBookingStart("menage-standard", "part")}
              >
                Réserver mon ménage →
              </Link>
              <a
                className="btn wa"
                href={waReserveHref}
                rel="noopener noreferrer"
                target="_blank"
                onClick={() => trackWhatsappClick("final", "particulier")}
              >
                <WhatsAppSvg /> WhatsApp
              </a>
              <Link className="btn dark" href="/entreprise#devis">
                Devis entreprise →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
    <Suspense fallback={null}>
      <HomeSearchParamsSync onAudienceChange={setAudience} />
    </Suspense>
    <MobileStickyBar audience={audience} />
    </>
  );
}
