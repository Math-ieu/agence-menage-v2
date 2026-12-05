import { Metadata } from "next";
import NettoyageUrgenceEntrepriseClient from "./NettoyageUrgenceEntrepriseClient";

export const metadata: Metadata = {
  title:
    "Nettoyage après sinistre pour entreprises à Casablanca, Rabat et Marrakech | Agence Ménage",
  description:
    "Remise en propreté des bureaux, commerces et locaux professionnels après sinistre. Étude au cas par cas à Casablanca, Rabat et Marrakech. Demandez un devis.",
  alternates: {
    canonical: "/services/entreprise/menage-post-sinistre",
    languages: {
      "fr-MA": "/services/entreprise/menage-post-sinistre",
      "x-default": "/services/entreprise/menage-post-sinistre",
    },
  },
  openGraph: {
    title:
      "Nettoyage après sinistre pour entreprises à Casablanca, Rabat et Marrakech | Agence Ménage",
    description:
      "Remise en propreté des bureaux, commerces et locaux professionnels après sinistre. Étude au cas par cas à Casablanca, Rabat et Marrakech.",
    url: "https://www.agencemenage.ma/services/entreprise/menage-post-sinistre",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Nettoyage après sinistre pour entreprises — Agence Ménage",
      },
    ],
  },
};

export default function NettoyageUrgenceEntreprisePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Nettoyage après sinistre pour entreprises",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech"],
    description:
      "Remise en propreté après sinistre pour bureaux, commerces et locaux professionnels à Casablanca, Rabat et Marrakech, sur étude au cas par cas après sécurisation.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NettoyageUrgenceEntrepriseClient />
    </>
  );
}
