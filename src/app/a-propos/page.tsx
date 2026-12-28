import { Metadata } from "next";
import AProposClient from "./AProposClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
  title: "À propos d’Agence Ménage | Notre équipe et notre expertise",
  description:
    "Découvrez Agence Ménage, son expertise du recrutement et du nettoyage professionnel, son équipe et ses engagements à Casablanca, Rabat, Marrakech et au Maroc.",
  keywords: [
    "Agence Ménage Maroc",
    "société de nettoyage Casablanca",
    "société de nettoyage Rabat",
    "nettoyage professionnel Marrakech",
    "Agence Premium ménage",
  ],
  alternates: {
    canonical: "/a-propos",
    languages: {
      "fr-MA": "/a-propos",
      "x-default": "/a-propos",
    },
  },
  openGraph: {
    title: "À propos d’Agence Ménage | Notre équipe et notre expertise",
    description:
      "Découvrez Agence Ménage, son expertise du recrutement et du nettoyage professionnel, son équipe et ses engagements à Casablanca, Rabat, Marrakech et au Maroc.",
    url: "https://www.agencemenage.ma/a-propos",
    type: "website",
    images: [{ url: "/og-a-propos.png", width: 1200, height: 630 }],
  },
};

export default function AProposPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.agencemenage.ma/#organization",
    name: "Agence Ménage",
    url: "https://www.agencemenage.ma",
    logo: "https://www.agencemenage.ma/assets/logo-agence-menage.png",
    description:
      "Services de ménage professionnel pour particuliers et entreprises au Maroc : ménage régulier, Airbnb, fin de chantier, post-sinistre, personnel de ménage dédié et nettoyage clé en main.",
    areaServed: ["Casablanca", "Rabat", "Marrakech", "Maroc"],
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
          { name: "À propos", url: "/a-propos" },
        ]}
      />
      <AProposClient />
    </>
  );
}
