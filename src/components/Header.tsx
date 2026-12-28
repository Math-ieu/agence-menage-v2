"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";

export default function Header() {
  const { config } = useSiteConfig();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpLang, setHelpLang] = useState<"fr" | "ar-MA" | "en">("fr");

  const closeAllMenus = () => {
    setMobileOpen(false);
    if (headerRef.current) {
      headerRef.current.querySelectorAll("details[open]").forEach((el) => {
        (el as HTMLDetailsElement).open = false;
      });
    }
  };

  useEffect(() => {
    const handler = () => setHelpOpen(true);
    window.addEventListener("am-open-help-dialog", handler);
    return () => window.removeEventListener("am-open-help-dialog", handler);
  }, []);

  // Ferme les menus déroulants et le tiroir mobile au clic ailleurs, clic sur un lien, Escape ou changement de route (fidèle à v5-navigation-js)
  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const header = headerRef.current;
      if (!header) return;
      const target = event.target as HTMLElement | null;
      if (!target || !header.contains(target)) {
        closeAllMenus();
        return;
      }
      if (target.closest("a")) {
        closeAllMenus();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAllMenus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 900) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    closeAllMenus();
  }, [pathname]);

  const handleDetailsToggle = (event: React.SyntheticEvent<HTMLDetailsElement>) => {
    const current = event.currentTarget;
    if (current.open && headerRef.current) {
      headerRef.current.querySelectorAll("details[open]").forEach((el) => {
        if (el !== current) {
          (el as HTMLDetailsElement).open = false;
        }
      });
    }
  };

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;

  const waFr = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je souhaite des renseignements sur vos services."
  );
  const waDarija = createWhatsAppLink(
    waNumber,
    "سلام، بغيت نسول على خدمات النظافة بالدارجة، عافاكم."
  );
  const waEn = createWhatsAppLink(
    waNumber,
    "Hello Agence Ménage, I would like help in English with your cleaning services."
  );

  return (
    <>
      <header ref={headerRef} className="v5-header" data-version="V6-RC3">
        <div className="v5-inner">
          <Link
            aria-label="Agence Ménage – Accueil"
            className="v5-logo"
            href="/"
            onClick={closeAllMenus}
          >
            <picture>
              <source srcSet="/assets/logo-agence-menage.avif" type="image/avif" />
              <source srcSet="/assets/logo-agence-menage.webp" type="image/webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Agence Ménage"
                height={57}
                width={132}
                src="/assets/logo-agence-menage.png"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </Link>

          <nav aria-label="Navigation principale" className="v5-desktop">
            <details className="v5-drop" onToggle={handleDetailsToggle}>
              <summary>
                Particuliers <span aria-hidden="true">▾</span>
              </summary>
              <div className="v5-panel">
                <Link href="/?univers=part#services">Tous nos services particuliers</Link>
                <Link href="/services/particulier/menage-standard">Ménage standard</Link>
                <Link href="/services/particulier/menage-standard?mode=abonnement">
                  Abonnement ménage
                </Link>
                <Link href="/services/particulier/grand-menage">Grand ménage</Link>
                <Link href="/services/particulier/menage-fin-chantier">Fin de chantier</Link>
                <Link href="/services/menage-airbnb">Ménage Airbnb</Link>
                <Link href="/services/particulier/menage-post-sinistre">Post-sinistre</Link>
              </div>
            </details>

            <details className="v5-drop" onToggle={handleDetailsToggle}>
              <summary>
                Entreprises <span aria-hidden="true">▾</span>
              </summary>
              <div className="v5-panel">
                <Link href="/entreprise">Toutes nos solutions entreprises</Link>
                <Link href="/services/entreprise/gestion-rh">Personnel de ménage dédié</Link>
                <Link href="/services/entreprise/gestion-360">Nettoyage clé en main</Link>
                <Link href="/services/entreprise/menage-bureaux">Ménage de bureaux</Link>
                <Link href="/services/entreprise/menage-fin-chantier">Fin de chantier</Link>
                <Link href="/services/entreprise/menage-post-sinistre">Post-sinistre</Link>
                <Link href="/services/menage-airbnb">Airbnb et conciergeries</Link>
              </div>
            </details>

            <Link href="/a-propos">À propos</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          <div className="v5-actions">
            <a
              className="v5-call"
              href={primaryPhoneHref}
              onClick={() => trackPhoneClick("header")}
            >
              Appeler
            </a>

            <button
              type="button"
              className="am-help-trigger"
              aria-haspopup="dialog"
              aria-expanded={helpOpen}
              onClick={() => setHelpOpen(true)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.4-3 4M12 17h.01" />
              </svg>
              Aide
            </button>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="v5-mobile-nav"
              className="v5-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? (
                <>
                  <X size={16} strokeWidth={2} aria-hidden="true" />
                  <span>Fermer</span>
                </>
              ) : (
                <>
                  <Menu size={16} strokeWidth={2} aria-hidden="true" />
                  <span>Menu</span>
                </>
              )}
            </button>
          </div>
        </div>

        <nav
          id="v5-mobile-nav"
          aria-label="Navigation mobile"
          className={`v5-mobile ${mobileOpen ? "open" : ""}`}
        >
          <Link href="/" onClick={() => setMobileOpen(false)}>
            Accueil
          </Link>
          <details className="v5-drop" onToggle={handleDetailsToggle}>
            <summary>
              Particuliers <span aria-hidden="true">▾</span>
            </summary>
            <div className="v5-panel">
              <Link href="/?univers=part#services" onClick={closeAllMenus}>
                Tous nos services particuliers
              </Link>
              <Link href="/services/particulier/menage-standard" onClick={() => setMobileOpen(false)}>
                Ménage standard
              </Link>
              <Link
                href="/services/particulier/menage-standard?mode=abonnement"
                onClick={() => setMobileOpen(false)}
              >
                Abonnement ménage
              </Link>
              <Link href="/services/particulier/grand-menage" onClick={() => setMobileOpen(false)}>
                Grand ménage
              </Link>
              <Link
                href="/services/particulier/menage-fin-chantier"
                onClick={() => setMobileOpen(false)}
              >
                Fin de chantier
              </Link>
              <Link href="/services/menage-airbnb" onClick={() => setMobileOpen(false)}>
                Ménage Airbnb
              </Link>
              <Link
                href="/services/particulier/menage-post-sinistre"
                onClick={() => setMobileOpen(false)}
              >
                Post-sinistre
              </Link>
            </div>
          </details>

          <details className="v5-drop" onToggle={handleDetailsToggle}>
            <summary>
              Entreprises <span aria-hidden="true">▾</span>
            </summary>
            <div className="v5-panel">
              <Link href="/entreprise" onClick={() => setMobileOpen(false)}>
                Toutes nos solutions entreprises
              </Link>
              <Link href="/services/entreprise/gestion-rh" onClick={() => setMobileOpen(false)}>
                Personnel de ménage dédié
              </Link>
              <Link href="/services/entreprise/gestion-360" onClick={() => setMobileOpen(false)}>
                Nettoyage clé en main
              </Link>
              <Link href="/services/entreprise/menage-bureaux" onClick={() => setMobileOpen(false)}>
                Ménage de bureaux
              </Link>
              <Link
                href="/services/entreprise/menage-fin-chantier"
                onClick={() => setMobileOpen(false)}
              >
                Fin de chantier
              </Link>
              <Link
                href="/services/entreprise/menage-post-sinistre"
                onClick={() => setMobileOpen(false)}
              >
                Post-sinistre
              </Link>
              <Link href="/services/menage-airbnb" onClick={() => setMobileOpen(false)}>
                Airbnb et conciergeries
              </Link>
            </div>
          </details>

          <Link href="/a-propos" onClick={() => setMobileOpen(false)}>
            À propos
          </Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)}>
            Blog
          </Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)}>
            Contact
          </Link>
          <Link href="/espace-employe" onClick={() => setMobileOpen(false)}>
            Nous rejoindre
          </Link>
        </nav>
      </header>

      {/* Modale d'assistance multilingue FR / Darija / English (fidèle maquette RC3) */}
      {helpOpen && (
        <div
          className="rc3-help-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="am-help-title"
          onClick={() => setHelpOpen(false)}
        >
          <div className="rc3-help-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <h2 id="am-help-title" style={{ fontSize: 19, fontWeight: 800, margin: 0 }}>
                Comment pouvons-nous vous aider ?
              </h2>
              <button
                type="button"
                aria-label="Fermer l’aide"
                onClick={() => setHelpOpen(false)}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  borderRadius: 8,
                  border: "1px solid #dce8e1",
                  background: "#fff",
                  fontSize: 22,
                }}
              >
                ×
              </button>
            </div>

            <div
              role="group"
              aria-label="Langue de l’assistance"
              style={{ display: "flex", gap: 6, margin: "16px 0" }}
            >
              {(
                [
                  { id: "fr", label: "Français" },
                  { id: "ar-MA", label: "الدارجة", dir: "rtl" as const },
                  { id: "en", label: "English" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={helpLang === item.id}
                  onClick={() => setHelpLang(item.id)}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    borderRadius: 8,
                    border: helpLang === item.id ? "2px solid #007e70" : "1px solid #dce8e1",
                    background: helpLang === item.id ? "#e0f0e8" : "#fff",
                    fontWeight: helpLang === item.id ? 700 : 500,
                    padding: "6px 10px",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {helpLang === "fr" && (
              <div>
                <p style={{ margin: "8px 0 14px" }}>
                  Une question sur nos services ? Demandez conseil à notre équipe.
                </p>
                <a
                  href={waFr}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsappClick("help_dialog_fr", "particulier")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 46,
                    marginBottom: 8,
                    borderRadius: 8,
                    background: "#007e70",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  Écrire sur WhatsApp
                </a>
                <a
                  href={primaryPhoneHref}
                  onClick={() => trackPhoneClick("help_dialog_fr")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 46,
                    borderRadius: 8,
                    background: "#fff",
                    color: "#075b50",
                    border: "1px solid #007e70",
                    fontWeight: 700,
                  }}
                >
                  Appeler le {primaryPhone}
                </a>
                <small style={{ display: "block", marginTop: 12, color: "#4d665d", fontSize: 13, lineHeight: 1.45 }}>
                  WhatsApp s&apos;ouvre dans une autre fenêtre (service tiers). Évitez d&apos;y envoyer des documents sensibles (CIN, justificatifs).{" "}
                  <Link
                    href="/confidentialite"
                    onClick={() => setHelpOpen(false)}
                    style={{ color: "#007e70", textDecoration: "underline", fontWeight: 600 }}
                  >
                    Confidentialité
                  </Link>
                </small>
              </div>
            )}

            {helpLang === "ar-MA" && (
              <div dir="rtl" lang="ar-MA">
                <p style={{ margin: "8px 0 14px" }}>
                  بغيتي شي مساعدة فخدمات النظافة؟ صيفط لينا ميساج بالدارجة.
                </p>
                <a
                  href={waDarija}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsappClick("help_dialog_darija", "particulier")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 46,
                    borderRadius: 8,
                    background: "#007e70",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  تواصل معنا فالواتساب
                </a>
                <small style={{ display: "block", marginTop: 12, color: "#4d665d", fontSize: 13, lineHeight: 1.5 }}>
                  الواتساب كيتحل فنافذة أخرى (خدمة خارجية). تجنب صيفط وثائق حساسة بحال بطاقة التعريف.{" "}
                  <Link
                    href="/confidentialite"
                    onClick={() => setHelpOpen(false)}
                    style={{ color: "#007e70", textDecoration: "underline", fontWeight: 600 }}
                  >
                    سياسة الخصوصية
                  </Link>
                </small>
              </div>
            )}

            {helpLang === "en" && (
              <div lang="en">
                <p style={{ margin: "8px 0 14px" }}>
                  Need help with our cleaning services? Send us a message in English.
                </p>
                <a
                  href={waEn}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsappClick("help_dialog_en", "particulier")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 46,
                    borderRadius: 8,
                    background: "#007e70",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  Message us on WhatsApp
                </a>
                <small style={{ display: "block", marginTop: 12, color: "#4d665d", fontSize: 13, lineHeight: 1.45 }}>
                  WhatsApp opens in a new window (third-party service). Please avoid sending sensitive ID documents.{" "}
                  <Link
                    href="/confidentialite"
                    onClick={() => setHelpOpen(false)}
                    style={{ color: "#007e70", textDecoration: "underline", fontWeight: 600 }}
                  >
                    Privacy notice
                  </Link>
                </small>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
