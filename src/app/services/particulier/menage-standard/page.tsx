import { Metadata } from "next";
import MenageStandardClient from "./MenageStandardClient";

export const metadata: Metadata = {
  title: "Ménage standard à Casablanca, Rabat et Marrakech — Agence Ménage",
  description:
    "Configurez votre ménage standard ponctuel ou en abonnement jusqu'à −25 % à Casablanca, Rabat et Marrakech. Tarif clair dès 240 DH (4 h · 1 intervenante).",
  alternates: {
    canonical: "/services/particulier/menage-standard",
    languages: {
      "fr-MA": "/services/particulier/menage-standard",
      "x-default": "/services/particulier/menage-standard",
    },
  },
  openGraph: {
    title: "Ménage standard à Casablanca, Rabat et Marrakech — Agence Ménage",
    description:
      "Configurez votre ménage standard ponctuel ou en abonnement jusqu'à −25 % à Casablanca, Rabat et Marrakech.",
    url: "https://www.agencemenage.ma/services/particulier/menage-standard",
    type: "website",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Ménage Standard Agence Ménage Casablanca, Rabat et Marrakech",
      },
    ],
  },
};

export default function MenageStandardPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Ménage Standard",
    "provider": {
      "@id": "https://www.agencemenage.ma/#organization"
    },
    "areaServed": ["Casablanca", "Rabat", "Marrakech"],
    "description": "Service de ménage standard ponctuel ou en abonnement pour particuliers à Casablanca, Rabat et Marrakech"
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MenageStandardClient />
    </>
  );
}
