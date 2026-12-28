import { Metadata } from "next";
import Gestion360Client from "./Gestion360Client";

export const metadata: Metadata = {
  title:
    "Nettoyage clé en main pour entreprises au Maroc | Agence Ménage",
  description:
    "Externalisez le nettoyage professionnel de vos sites au Maroc : équipes dédiées, produits, machines, supervision et reporting hebdomadaire. Demandez une étude clé en main sur devis.",
  alternates: {
    canonical: "/services/entreprise/gestion-360",
    languages: {
      "fr-MA": "/services/entreprise/gestion-360",
      "x-default": "/services/entreprise/gestion-360",
    },
  },
  openGraph: {
    title:
      "Nettoyage clé en main pour entreprises au Maroc | Agence Ménage",
    description:
      "Externalisez le nettoyage professionnel de vos sites au Maroc : équipes dédiées, produits, machines, supervision et reporting hebdomadaire.",
    url: "https://www.agencemenage.ma/services/entreprise/gestion-360",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Nettoyage clé en main de vos locaux — Agence Ménage",
      },
    ],
  },
};

export default function Gestion360Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Nettoyage clé en main pour entreprises",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
    description:
      "Solution complète de nettoyage clé en main : personnel dédié, produits, machines, supervision, contrôle qualité et reporting hebdomadaire.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Gestion360Client />
    </>
  );
}
