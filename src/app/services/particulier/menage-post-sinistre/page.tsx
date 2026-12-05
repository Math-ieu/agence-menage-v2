import { Metadata } from "next";
import NettoyageUrgenceClient from "./NettoyageUrgenceClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
  title:
    "Nettoyage après sinistre à domicile à Casablanca, Rabat et Marrakech | Agence Ménage",
  description:
    "Remise en propreté de votre logement après un sinistre. Étude au cas par cas à Casablanca, Rabat et Marrakech. Demandez un devis.",
  keywords: [
    "nettoyage après sinistre Casablanca",
    "nettoyage après sinistre Rabat",
    "nettoyage après sinistre Marrakech",
    "nettoyage dégât des eaux",
    "nettoyage après incendie",
    "remise en état sinistre",
  ],
  alternates: {
    canonical: "https://www.agencemenage.ma/services/particulier/menage-post-sinistre",
  },
  openGraph: {
    title:
      "Nettoyage après sinistre à domicile à Casablanca, Rabat et Marrakech | Agence Ménage",
    description:
      "Remise en état après dégât des eaux, incendie ou sinistre domestique après sécurisation des lieux. Devis détaillé pour votre assurance.",
    url: "https://www.agencemenage.ma/services/particulier/menage-post-sinistre",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function NettoyageUrgencePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Nettoyage après sinistre à domicile",
    provider: {
      "@type": "LocalBusiness",
      name: "Agence Ménage",
      url: "https://www.agencemenage.ma",
    },
    areaServed: ["Casablanca", "Rabat", "Marrakech"],
    description:
      "Remise en état après dégât des eaux, incendie, fumée ou bris de glace après sécurisation des lieux, sur devis après étude.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <JsonLdBreadcrumb
        items={[
          { name: "Accueil", url: "/" },
          { name: "Nettoyage après sinistre", url: "/services/particulier/menage-post-sinistre" },
        ]}
      />
      <NettoyageUrgenceClient />
    </>
  );
}
