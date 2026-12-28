import { Metadata } from "next";
import EntrepriseClient from "./EntrepriseClient";

export const metadata: Metadata = {
  title: "Entreprise de nettoyage professionnel au Maroc | Agence Ménage",
  description:
    "Solutions de nettoyage professionnel : Personnel de ménage dédié, Nettoyage clé en main, bureaux et fin de chantier. Déploiement national sur étude. Demandez une proposition.",
  alternates: {
    canonical: "/entreprise",
    languages: {
      "fr-MA": "/entreprise",
      "x-default": "/entreprise",
    },
  },
  openGraph: {
    title: "Entreprise de nettoyage professionnel au Maroc | Agence Ménage",
    description:
      "Solutions de nettoyage professionnel : Personnel de ménage dédié, Nettoyage clé en main, bureaux et fin de chantier. Déploiement national sur étude.",
    url: "https://www.agencemenage.ma/entreprise",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Solutions de nettoyage professionnel pour entreprises — Agence Ménage",
      },
    ],
  },
};

export default function EntreprisePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Nettoyage professionnel et externalisation de la propreté pour entreprises",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
    description:
      "Solutions de nettoyage professionnel pour entreprises : Personnel de ménage dédié, Nettoyage clé en main, ménage de bureaux, fin de chantier et post-sinistre.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EntrepriseClient />
    </>
  );
}
