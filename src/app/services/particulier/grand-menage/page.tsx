import { Metadata } from "next";
import GrandMenageClient from "./GrandMenageClient";

export const metadata: Metadata = {
  title: "Grand ménage à Casablanca, Rabat et Marrakech — Agence Ménage",
  description:
    "Grand ménage en profondeur à Casablanca, Rabat et Marrakech (2 à 8 intervenantes, dès 560 DH pour 2 pers. × 4 h). Tarif transparent avant confirmation.",
  alternates: {
    canonical: "/services/particulier/grand-menage",
    languages: {
      "fr-MA": "/services/particulier/grand-menage",
      "x-default": "/services/particulier/grand-menage",
    },
  },
  openGraph: {
    title: "Grand ménage à Casablanca, Rabat et Marrakech — Agence Ménage",
    description:
      "Grand ménage en profondeur à Casablanca, Rabat et Marrakech dès 560 DH.",
    url: "https://www.agencemenage.ma/services/particulier/grand-menage",
    type: "website",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Grand Ménage Agence de Ménage Casablanca, Rabat et Marrakech",
      },
    ],
  },
};

export default function GrandMenagePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Grand Ménage",
    "provider": {
      "@id": "https://www.agencemenage.ma/#organization"
    },
    "areaServed": ["Casablanca", "Rabat", "Marrakech"],
    "description": "Service de grand ménage en profondeur pour particuliers à Casablanca, Rabat et Marrakech"
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GrandMenageClient />
    </>
  );
}
