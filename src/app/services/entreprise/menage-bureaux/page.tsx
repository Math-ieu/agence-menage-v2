import { Metadata } from "next";
import MenageBureauxClient from "./MenageBureauxClient";

export const metadata: Metadata = {
  title: "Ménage de bureaux à Casablanca, Rabat et Marrakech | Agence Ménage",
  description:
    "Nettoyage de bureaux, cabinets médicaux, cabinets d’avocats et locaux professionnels à Casablanca, Rabat et Marrakech. Ponctuel ou abonnement, tarifs HT.",
  alternates: {
    canonical: "/services/entreprise/menage-bureaux",
    languages: {
      "fr-MA": "/services/entreprise/menage-bureaux",
      "x-default": "/services/entreprise/menage-bureaux",
    },
  },
  openGraph: {
    title: "Ménage de bureaux à Casablanca, Rabat et Marrakech | Agence Ménage",
    description:
      "Nettoyage de bureaux, cabinets médicaux, cabinets d’avocats et locaux professionnels à Casablanca, Rabat et Marrakech. Ponctuel ou abonnement, tarifs HT.",
    url: "https://www.agencemenage.ma/services/entreprise/menage-bureaux",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Ménage de bureaux — Agence Ménage Casablanca, Rabat et Marrakech",
      },
    ],
  },
};

export default function MenageBureauxPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Ménage de bureaux et locaux professionnels",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech"],
    description:
      "Nettoyage ponctuel ou en abonnement de bureaux, cabinets médicaux et locaux professionnels à Casablanca, Rabat et Marrakech. Tarifs HT.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MenageBureauxClient />
    </>
  );
}
