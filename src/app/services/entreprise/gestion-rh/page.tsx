import { Metadata } from "next";
import GestionRhClient from "./GestionRhClient";

export const metadata: Metadata = {
  title:
    "Personnel de ménage dédié pour entreprises au Maroc | Agence Ménage",
  description:
    "Externalisez le recrutement, la paie et la gestion de votre personnel de ménage dédié au Maroc. Dès un agent, remplacement sous 48 h selon contrat. Demandez une étude personnalisée.",
  alternates: {
    canonical: "/services/entreprise/gestion-rh",
    languages: {
      "fr-MA": "/services/entreprise/gestion-rh",
      "x-default": "/services/entreprise/gestion-rh",
    },
  },
  openGraph: {
    title:
      "Personnel de ménage dédié pour entreprises au Maroc | Agence Ménage",
    description:
      "Externalisez le recrutement, la paie et la gestion de votre personnel de ménage dédié au Maroc. Dès un agent, remplacement sous 48 h selon contrat.",
    url: "https://www.agencemenage.ma/services/entreprise/gestion-rh",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Personnel de ménage dédié — Agence Ménage",
      },
    ],
  },
};

export default function GestionRhPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Personnel de ménage dédié pour entreprises",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
    description:
      "Mise à disposition de personnel de ménage dédié : recrutement, paie, déclarations sociales et remplacements au Maroc.",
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
