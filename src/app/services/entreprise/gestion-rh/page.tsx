import { Metadata } from "next";
import GestionRhClient from "./GestionRhClient";

export const metadata: Metadata = {
  title:
    "Gestion RH et mise à disposition de personnel de nettoyage au Maroc | Agence Ménage",
  description:
    "Externalisez le recrutement, la paie et la gestion RH de vos agents de nettoyage au Maroc. Personnel dédié dès un agent, remplacement sous 48 h selon contrat. Demandez une étude personnalisée.",
  alternates: {
    canonical: "/services/entreprise/gestion-rh",
    languages: {
      "fr-MA": "/services/entreprise/gestion-rh",
      "x-default": "/services/entreprise/gestion-rh",
    },
  },
  openGraph: {
    title:
      "Gestion RH et mise à disposition de personnel de nettoyage au Maroc | Agence Ménage",
    description:
      "Externalisez le recrutement, la paie et la gestion RH de vos agents de nettoyage au Maroc. Personnel dédié dès un agent, remplacement sous 48 h selon contrat.",
    url: "https://www.agencemenage.ma/services/entreprise/gestion-rh",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Gestion RH du personnel de nettoyage — Agence Ménage",
      },
    ],
  },
};

export default function GestionRhPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Gestion RH et mise à disposition de personnel de nettoyage",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
    description:
      "Externalisation du recrutement, de la paie, des déclarations sociales et des remplacements de votre personnel de nettoyage dédié au Maroc.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GestionRhClient />
    </>
  );
}
