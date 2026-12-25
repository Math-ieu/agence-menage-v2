"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import MobileServiceDock from "@/components/MobileServiceDock";

export default function GlobalMobileDock() {
  const pathname = usePathname() || "/";
  const [mounted, setMounted] = useState(false);
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || typeof document === "undefined") return;
    const syncDir = () => setIsRtl(document.documentElement.dir === "rtl");
    syncDir();
    const observer = new MutationObserver(syncDir);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, [mounted, pathname]);

  // Rendu strictement client après hydratation (position: fixed -> 0 CLS, 0 mismatch SSR/React #418)
  if (!mounted) {
    return null;
  }

  // Accueil gère son propre MobileStickyBar ; chaque article de blog gère son dock contextualisé
  if (
    pathname === "/" ||
    pathname === "/index" ||
    (pathname.startsWith("/blog/") && pathname !== "/blog/")
  ) {
    return null;
  }

  if (pathname.startsWith("/espace-employe")) {
    return (
      <MobileServiceDock
        mode="recruitment"
        ariaLabel={isRtl ? "التسجيل للعمل" : "Action recrutement"}
        ctaLabel={isRtl ? "سجل باش تخدم معانا" : "Déposer ma candidature"}
        onCtaClick={() => {
          const target =
            document.getElementById("candidature") ||
            document.querySelector("form");
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}
      />
    );
  }

  if (pathname.startsWith("/contact")) {
    return (
      <MobileServiceDock
        mode="contact"
        audience="part"
        waMessage="Bonjour Agence Ménage, j'ai une question via la page contact."
      />
    );
  }

  const isProPage =
    pathname.startsWith("/entreprise") || pathname.startsWith("/services/entreprise");

  const ctaTarget = (() => {
    if (pathname.includes("/menage-airbnb")) {
      return {
        label: "Être recontacté",
        href: "#reservation",
        service: "menage-airbnb",
      };
    }
    if (pathname.includes("/menage-fin-chantier")) {
      return {
        label: "Demander un devis",
        href: isProPage ? "#devis" : "#reservation",
        service: isProPage ? "fin-de-chantier-b2b" : "fin-de-chantier-b2c",
      };
    }
    if (pathname.includes("/menage-post-sinistre")) {
      return {
        label: "Évaluation",
        href: "#devis",
        service: isProPage ? "post-sinistre-b2b" : "post-sinistre-b2c",
      };
    }
    if (pathname.includes("/gestion-rh") || pathname.includes("/gestion-360")) {
      return {
        label: "Demander un devis",
        href: "#devis",
        service: pathname.includes("/gestion-360") ? "gestion-360" : "gestion-rh",
      };
    }
    if (isProPage) {
      return {
        label: "Devis pro",
        href: pathname === "/entreprise" ? "#devis" : "#reservation",
        service: "b2b",
      };
    }
    if (pathname.includes("/grand-menage")) {
      return {
        label: "Réserver",
        href: "#reservation",
        service: "grand-menage",
      };
    }
    if (pathname === "/blog" || pathname === "/blog/") {
      return {
        label: "Nos services",
        href: "/#services",
        service: "blog",
      };
    }
    return {
      label: "Réserver",
      href: pathname.includes("/menage-standard")
        ? "#reservation"
        : "/services/particulier/menage-standard",
      service: "menage-standard",
    };
  })();

  const handleDockCtaClick = () => {
    if (ctaTarget.href.startsWith("#")) {
      const el =
        document.getElementById(ctaTarget.href.slice(1)) ||
        document.querySelector("form");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
  };

  return (
    <MobileServiceDock
      mode="commercial"
      audience={isProPage ? "pro" : "part"}
      ctaLabel={ctaTarget.label}
      ctaHref={ctaTarget.href}
      onCtaClick={ctaTarget.href.startsWith("#") ? handleDockCtaClick : undefined}
      bookingService={ctaTarget.service}
    />
  );
}
