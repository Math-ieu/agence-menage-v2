import { Metadata } from "next";
import MenageFinChantierEntrepriseClient from "./MenageFinChantierEntrepriseClient";

export const metadata: Metadata = {
  title: "Nettoyage de fin de chantier pour entreprises au Maroc | Agence Ménage",
  description:
    "Nettoyage après travaux pour professionnels, promoteurs et entreprises. Forfait au m² sur devis, interventions par phases et couverture nationale sur étude.",
  alternates: {
    canonical: "/services/entreprise/menage-fin-chantier",
    languages: {
      "fr-MA": "/services/entreprise/menage-fin-chantier",
      "x-default": "/services/entreprise/menage-fin-chantier",
    },
  },
  openGraph: {
    title: "Nettoyage de fin de chantier pour entreprises au Maroc | Agence Ménage",
    description:
      "Nettoyage après travaux pour professionnels, promoteurs et entreprises. Forfait au m² sur devis, interventions par phases et couverture nationale sur étude.",
    url: "https://www.agencemenage.ma/services/entreprise/menage-fin-chantier",
    type: "website",
    images: [
      {
        url: "/og-entreprise.png",
        width: 1200,
        height: 630,
        alt: "Nettoyage de fin de chantier pour entreprises — Agence Ménage",
      },
    ],
  },
};

export default function MenageFinChantierEntreprisePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Nettoyage de fin de chantier pour entreprises",
    provider: {
      "@id": "https://www.agencemenage.ma/#organization",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
    description:
      "Nettoyage après travaux pour professionnels, promoteurs et entreprises au Maroc. Forfait au m² sur devis HT.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MenageFinChantierEntrepriseClient />
    </>
  );
}
