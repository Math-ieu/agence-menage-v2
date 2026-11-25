"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import logoPlaceholder from "@/assets/LOGO-AGENCE-MENAGE.webp";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { pushDataLayer, type AudienceType } from "@/lib/v32-utils";
import PromoCodeBanner from "@/components/PromoCodeBanner";
import { PhoneIcon, WhatsAppIcon } from "@/components/home/HomeIcons";

const Header = () => {
  const { config } = useSiteConfig();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, j'ai une question."
  );
  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;

  const triggerAudienceOnHome = (
    e: React.MouseEvent<HTMLAnchorElement>,
    audience: AudienceType
  ) => {
    if (!isHome) {
      setIsMobileMenuOpen(false);
      return;
    }
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("am:set-audience", { detail: audience })
    );
    setIsMobileMenuOpen(false);
    const target = document.getElementById("services");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCloseMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
      <Suspense fallback={null}>
        <PromoCodeBanner />
      </Suspense>

      <header
        className={`font-v32 sticky top-0 w-full bg-white/[0.97] backdrop-blur-md border-b border-[#edf1ef] ${
          isMobileMenuOpen ? "z-[110]" : "z-50"
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px] min-h-[65px] md:min-h-[74px] flex items-center gap-[9px] md:gap-[20px] lg:gap-[25px]">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="Agence Ménage - Accueil"
            className="flex items-center shrink-0"
            onClick={handleCloseMenu}
          >
            <Image
              src={logoPlaceholder}
              alt="Agence Ménage"
              className="h-[38px] md:h-[46px] w-auto block"
              priority
            />
          </Link>

          {/* Desktop Navigation — Exact 5 clean V3.2 items */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center justify-center flex-1 gap-[14px] lg:gap-[26px]"
          >
            {isHome ? (
              <a
                href="#services"
                onClick={(e) => triggerAudienceOnHome(e, "part")}
                className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
              >
                Particuliers
              </a>
            ) : (
              <Link
                href="/#services"
                className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
              >
                Particuliers
              </Link>
            )}

            {isHome ? (
              <a
                href="#services"
                onClick={(e) => triggerAudienceOnHome(e, "pro")}
                className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
              >
                Entreprises
              </a>
            ) : (
              <Link
                href="/?audience=pro#services"
                className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
              >
                Entreprises
              </Link>
            )}

            <Link
              href={isHome ? "#avis" : "/#avis"}
              className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
            >
              Avis clients
            </Link>

            <Link
              href={isHome ? "#equipe" : "/#equipe"}
              className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
            >
              Notre équipe
            </Link>

            <Link
              href={isHome ? "#faq" : "/#faq"}
              className="text-[12px] lg:text-[13px] font-bold text-[#385d55] hover:text-[#007d6d] transition-colors whitespace-nowrap"
            >
              FAQ
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-[9px] ml-auto md:ml-0 shrink-0">
            {/* Desktop WhatsApp outline button */}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Poser une question via WhatsApp"
              onClick={() =>
                pushDataLayer({
                  event: "whatsapp_click",
                  location: "header",
                })
              }
              className="hidden lg:inline-flex items-center justify-center gap-[10px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] border border-[#9fd9b5] bg-white text-[#137a3e] hover:-translate-y-[1px] hover:bg-[#f4fbf7] transition-all whitespace-nowrap"
            >
              <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
              <span>WhatsApp</span>
            </a>

            {/* Desktop & Tablet Primary Booking CTA */}
            <Link
              href="/services/particulier/menage-standard"
              onClick={() =>
                pushDataLayer({
                  event: "booking_start_click",
                  location: "header",
                })
              }
              className="hidden md:inline-flex items-center justify-center gap-[10px] min-h-[44px] lg:min-h-[48px] px-[16px] lg:px-[19px] py-[10px] lg:py-[12px] rounded-[10px] font-extrabold text-[13px] bg-[#007d6d] hover:bg-[#006658] text-white shadow-[0_7px_15px_rgba(0,125,109,0.1)] hover:-translate-y-[1px] transition-all whitespace-nowrap"
            >
              <span>Réserver</span>
              <span aria-hidden="true" className="text-[19px] leading-none">
                →
              </span>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              className="md:hidden inline-flex items-center justify-center w-[40px] h-[40px] border border-[#dbeae4] rounded-[9px] bg-white text-[#153d38] text-[21px] leading-none hover:bg-[#f5faf8] transition-colors"
            >
              {isMobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <nav
            aria-label="Menu mobile"
            className="md:hidden bg-white border-t border-[#dbeae4] px-[18px] pt-[12px] pb-[20px] grid gap-[4px] shadow-lg max-h-[calc(100vh-70px)] overflow-y-auto"
          >
            {isHome ? (
              <a
                href="#services"
                onClick={(e) => triggerAudienceOnHome(e, "part")}
                className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
              >
                Services particuliers
              </a>
            ) : (
              <Link
                href="/#services"
                onClick={handleCloseMenu}
                className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
              >
                Services particuliers
              </Link>
            )}

            {isHome ? (
              <a
                href="#services"
                onClick={(e) => triggerAudienceOnHome(e, "pro")}
                className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
              >
                Services entreprises
              </a>
            ) : (
              <Link
                href="/?audience=pro#services"
                onClick={handleCloseMenu}
                className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
              >
                Services entreprises
              </Link>
            )}

            <Link
              href="/services/menage-airbnb"
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Ménage Airbnb
            </Link>

            <Link
              href={isHome ? "#avis" : "/#avis"}
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Avis clients
            </Link>

            <Link
              href={isHome ? "#engagements" : "/#engagements"}
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Pourquoi nous choisir
            </Link>

            <Link
              href={isHome ? "#faq" : "/#faq"}
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Questions fréquentes
            </Link>

            <Link
              href={isHome ? "#zones" : "/#zones"}
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Nos bureaux et zones
            </Link>

            <Link
              href={isHome ? "#equipe" : "/#equipe"}
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Notre équipe
            </Link>

            <div className="my-1 border-t border-[#eef4f1]" />

            <Link
              href="/blog"
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Blog
            </Link>

            <Link
              href="/a-propos"
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              À propos
            </Link>

            <Link
              href="/espace-employe"
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Espace employé
            </Link>

            <Link
              href="/contact"
              onClick={handleCloseMenu}
              className="py-[9px] px-[8px] text-[13.5px] font-bold text-[#153d38] hover:text-[#007d6d] hover:bg-[#f3faf6] rounded-lg transition-colors"
            >
              Contact
            </Link>

            <a
              href={primaryPhoneHref}
              onClick={() => {
                handleCloseMenu();
                pushDataLayer({
                  event: "phone_click",
                  phone_location: "mobile_menu",
                  phone_number: primaryPhone,
                });
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[#e9f7f1] border border-[#b8e0d0] text-[#006658] font-extrabold text-[13px]"
            >
              <PhoneIcon className="w-[16px] h-[16px] shrink-0" />
              <span>Appeler le {primaryPhone}</span>
            </a>
          </nav>
        )}
      </header>
    </>
  );
};

export default Header;
