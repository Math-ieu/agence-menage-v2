"use client";

import React from "react";
import { usePathname } from "next/navigation";
import MobileServiceDock from "@/components/MobileServiceDock";

export default function GlobalMobileDock() {
  const pathname = usePathname() || "/";

  if (pathname === "/" || pathname.startsWith("/merci") || pathname.endsWith("/merci")) {
    return null;
  }

  if (pathname.startsWith("/espace-employe")) {
    return (
      <MobileServiceDock
        mode="recruitment"
        ctaLabel="Postuler en ligne"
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
        href: "#reservation",
        service: isProPage ? "fin-de-chantier-b2b" : "fin-de-chantier-b2c",
      };
    }
    if (pathname.includes("/menage-post-sinistre")) {
      return {
        label: "Évaluation",
        href: "#reservation",
        service: isProPage ? "post-sinistre-b2b" : "post-sinistre-b2c",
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
