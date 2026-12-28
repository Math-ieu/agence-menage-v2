"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/home/HomeIcons";
import SafeEmailLink from "./SafeEmailLink";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { openCookieSettings } from "@/lib/consent";
import { trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";
import {
  DEFAULT_SITE_CONFIG,
  OFFICIAL_LEGAL_NAME,
  OFFICIAL_SIEGE_ADDRESS,
} from "@/lib/site-config";
import logoPlaceholder from "@/assets/LOGO-AGENCE-MENAGE.webp";

function isSafeHttpsUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const particulierLinks = [
  { href: "/?univers=part#services", label: "Tous nos services particuliers" },
  { href: "/services/particulier/menage-standard", label: "Ménage standard" },
  { href: "/services/particulier/menage-standard?mode=abonnement", label: "Abonnement ménage" },
  { href: "/services/particulier/grand-menage", label: "Grand ménage" },
  { href: "/services/particulier/menage-fin-chantier", label: "Fin de chantier" },
  { href: "/services/menage-airbnb", label: "Ménage Airbnb" },
  { href: "/services/particulier/menage-post-sinistre", label: "Post-sinistre" },
];

const entrepriseLinks = [
  { href: "/entreprise", label: "Toutes nos solutions entreprises" },
  { href: "/services/entreprise/gestion-rh", label: "Personnel de ménage dédié" },
  { href: "/services/entreprise/gestion-360", label: "Nettoyage clé en main" },
  { href: "/services/entreprise/menage-bureaux", label: "Ménage de bureaux" },
  { href: "/services/entreprise/menage-fin-chantier", label: "Fin de chantier" },
  { href: "/services/entreprise/menage-post-sinistre", label: "Post-sinistre" },
  { href: "/services/menage-airbnb", label: "Airbnb et conciergeries" },
];

const agenceLinks = [
  { href: "/a-propos", label: "À propos" },
  { href: "/#references", label: "Nos références" },
  { href: "/#equipe", label: "Notre équipe" },
  { href: "/blog", label: "Blog et conseils" },
  { href: "/espace-employe", label: "Nous rejoindre" },
  { href: "/contact", label: "Contact" },
];

const contactProfileLinks = [
  { href: "/contact?profil=private", label: "Service particuliers" },
  { href: "/contact?profil=business", label: "Service entreprises" },
  { href: "/contact?profil=existing", label: "Service client" },
];

const legalLinks = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions-generales", label: "Conditions générales" },
  { href: "/confidentialite", label: "Confidentialité et cookies" },
];

const ColumnTitle = ({ children }: { children: React.ReactNode }) => (
  <>
    <h3 className="font-black text-sm lg:text-base uppercase tracking-wide text-white m-0">
      {children}
    </h3>
    <div className="w-10 h-0.5 bg-secondary mt-2 mb-5" />
  </>
);

const Footer = () => {
  const { config } = useSiteConfig();

  const facebookHref = isSafeHttpsUrl(config.facebook_url || DEFAULT_SITE_CONFIG.facebook_url);
  const instagramHref = isSafeHttpsUrl(config.instagram_url || DEFAULT_SITE_CONFIG.instagram_url);
  const tiktokHref = isSafeHttpsUrl(config.tiktok_url);

  const phoneMobile1 = config.phone_mobile_1 || DEFAULT_SITE_CONFIG.phone_mobile_1;
  const phoneMobile1Intl = config.phone_mobile_1_intl || DEFAULT_SITE_CONFIG.phone_mobile_1_intl;
  const phoneMobile2 = config.phone_mobile_2 || DEFAULT_SITE_CONFIG.phone_mobile_2;
  const phoneMobile2Intl = config.phone_mobile_2_intl || DEFAULT_SITE_CONFIG.phone_mobile_2_intl;
  const phoneFixe = config.phone_fixe || DEFAULT_SITE_CONFIG.phone_fixe;
  const phoneFixeIntl =
    config.phone_fixe_intl && !config.phone_fixe_intl.replace(/\s+/g, "").includes("522200177")
      ? config.phone_fixe_intl
      : "+212522200239";
  const waDigits = (config.whatsapp_number || DEFAULT_SITE_CONFIG.whatsapp_number || "+212664331463")
    .replace(/[^\d]/g, "");
  const whatsappFooterHref = `https://wa.me/${waDigits || "212664331463"}`;
  const emailContact = config.email_contact || DEFAULT_SITE_CONFIG.email_contact;
  const casaLabel = config.bureau_casa_label || "Bureau Casablanca";
  const casaAddress =
    config.bureau_casa_address || DEFAULT_SITE_CONFIG.bureau_casa_address;
  const rabatLabel = config.bureau_rabat_label || "Bureau Rabat";
  const rabatAddress =
    config.bureau_rabat_address || "Avenue Hassan II, centre commercial Reda, porte G, appt. 49";

  return (
    <footer className="am-site-footer bg-[#103e35] text-[#d3e6dd] font-sans pb-20 min-[1051px]:pb-0">
      {/* Main container (structure RC3 : bloc marque + grille 4 colonnes) */}
      <div className="mx-auto max-w-[1200px] w-full px-5 md:px-8 pt-12 pb-10">
        {/* Top brand bar (logo blanc design ancien + réseaux sociaux Facebook / Instagram) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-9 border-b border-[#467368]/60">
          <div className="flex flex-col items-start">
            <Link href="/" aria-label="Agence Ménage — Accueil" className="inline-block mb-3">
              <Image
                src={logoPlaceholder}
                alt="Agence Ménage"
                className="h-12 md:h-14 w-auto brightness-0 invert"
              />
            </Link>
            <p className="text-white/95 font-bold text-sm md:text-base leading-relaxed max-w-lg m-0">
              Votre partenaire pour le ménage à domicile et le nettoyage professionnel au Maroc.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {facebookHref && (
              <a
                href={facebookHref}
                aria-label="Visiter notre page Facebook"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 text-white p-2.5 rounded-full hover:bg-secondary hover:text-secondary-foreground transition-colors inline-flex items-center justify-center"
              >
                <Facebook className="w-5 h-5" />
              </a>
            )}
            {instagramHref && (
              <a
                href={instagramHref}
                aria-label="Visiter notre page Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 text-white p-2.5 rounded-full hover:bg-secondary hover:text-secondary-foreground transition-colors inline-flex items-center justify-center"
              >
                <Instagram className="w-5 h-5" />
              </a>
            )}
            {tiktokHref && (
              <a
                href={tiktokHref}
                aria-label="Visiter notre page TikTok"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 text-white p-2.5 rounded-full hover:bg-secondary hover:text-secondary-foreground transition-colors inline-flex items-center justify-center"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* 4 Columns RC3 structure — proportions équilibrées pour le bloc Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.9fr_1.35fr] gap-8 lg:gap-10 pt-10">
          {/* 1. Particuliers */}
          <div>
            <ColumnTitle>Particuliers</ColumnTitle>
            <ul className="space-y-2.5 list-none p-0 m-0">
              {particulierLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#d3e6dd]/90 hover:text-white transition-colors font-medium text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. Entreprises */}
          <div>
            <ColumnTitle>Entreprises</ColumnTitle>
            <ul className="space-y-2.5 list-none p-0 m-0">
              {entrepriseLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#d3e6dd]/90 hover:text-white transition-colors font-medium text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Agence Ménage */}
          <div>
            <ColumnTitle>Agence Ménage</ColumnTitle>
            <ul className="space-y-2.5 list-none p-0 m-0">
              {agenceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#d3e6dd]/90 hover:text-white transition-colors font-medium text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Contact */}
          <div>
            <ColumnTitle>Contact</ColumnTitle>
            <ul className="space-y-2 list-none p-0 m-0 mb-5">
              {contactProfileLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#d3e6dd]/90 hover:text-white transition-colors font-medium text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="space-y-2.5 list-none p-0 m-0 text-sm">
              <li className="flex items-center gap-2.5 font-semibold text-white">
                <Phone className="w-4 h-4 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <a
                  href={`tel:${phoneMobile1Intl}`}
                  onClick={() => trackPhoneClick("footer_mobile")}
                  className="hover:text-secondary transition-colors py-1"
                >
                  {phoneMobile1}
                </a>
              </li>

              <li className="flex items-start gap-2.5 font-semibold text-white">
                <WhatsAppIcon className="w-4 h-4 mt-1 shrink-0 text-secondary" />
                <div className="flex flex-col">
                  <a
                    href={whatsappFooterHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsappClick("footer_whatsapp")}
                    className="hover:text-secondary transition-colors text-[#d3e6dd]/95 py-0.5"
                  >
                    {phoneMobile2} (WhatsApp)
                  </a>
                  <span className="text-[11px] font-normal leading-snug text-[#d3e6dd]/75 mt-0.5">
                    Échange via WhatsApp (service tiers) : évitez les documents sensibles.{" "}
                    <Link
                      href="/confidentialite"
                      className="underline text-[#d3e6dd] hover:text-white"
                    >
                      Confidentialité
                    </Link>
                  </span>
                </div>
              </li>

              <li className="flex items-center gap-2.5 font-semibold text-white">
                <Phone className="w-4 h-4 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <a
                  href={`tel:${phoneFixeIntl}`}
                  onClick={() => trackPhoneClick("footer_fixe")}
                  className="hover:text-secondary transition-colors text-[#d3e6dd]/85 text-xs py-1"
                >
                  {phoneFixe} (Fixe)
                </a>
              </li>

              <li className="flex items-center gap-2.5 font-semibold text-white">
                <Mail className="w-4 h-4 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <SafeEmailLink
                  email={emailContact}
                  className="hover:text-secondary transition-colors break-all py-0.5"
                >
                  {emailContact}
                </SafeEmailLink>
              </li>

              <li className="flex items-start gap-2.5 text-xs leading-snug pt-1.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <div>
                  <span className="font-bold text-white block">Siège social &amp; courrier</span>
                  <span className="text-[#d3e6dd]/80">{OFFICIAL_SIEGE_ADDRESS}</span>
                </div>
              </li>

              <li className="flex items-start gap-2.5 text-xs leading-snug">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <div>
                  <span className="font-bold text-white block">Accueil commercial — {casaLabel}</span>
                  <span className="text-[#d3e6dd]/80">{casaAddress}</span>
                </div>
              </li>

              <li className="flex items-start gap-2.5 text-xs leading-snug">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-secondary" strokeWidth={2} aria-hidden="true" />
                <div>
                  <span className="font-bold text-white block">{rabatLabel}</span>
                  <span className="text-[#d3e6dd]/80">{rabatAddress}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom zones & legal bar (structure RC3 + design propre ancien footer) */}
      <div className="border-t border-[#467368]/60 bg-black/10">
        <div className="mx-auto max-w-[1200px] w-full px-5 md:px-8 py-6 space-y-3">
          <div className="text-xs text-[#d3e6dd]/85 space-y-1">
            <p className="m-0">
              <strong className="text-white">Zones desservies :</strong> Casablanca · Rabat · Marrakech, selon le service.
            </p>
            <p className="m-0">
              Déploiement national sur étude : Personnel de ménage dédié, Nettoyage clé en main et fin de chantier entreprises.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
            <p className="text-[#d3e6dd]/75 font-medium m-0">
              © 2026 {OFFICIAL_LEGAL_NAME} — RC Casablanca 704771 · IF 71002832 · ICE 003854034000063.
            </p>
            <nav aria-label="Liens légaux" className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
              {legalLinks.map((link) => (
                <span key={link.href} className="inline-flex items-center gap-2">
                  <Link
                    href={link.href}
                    className="text-[#d3e6dd]/80 hover:text-white transition-colors min-h-[44px] inline-flex items-center"
                  >
                    {link.label}
                  </Link>
                  <span className="text-white/30" aria-hidden="true">·</span>
                </span>
              ))}
              <button
                type="button"
                onClick={openCookieSettings}
                className="text-[#d3e6dd]/80 hover:text-white transition-colors underline-offset-2 hover:underline bg-transparent border-0 p-0 cursor-pointer min-h-[44px] inline-flex items-center"
              >
                Gérer mes cookies
              </button>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
