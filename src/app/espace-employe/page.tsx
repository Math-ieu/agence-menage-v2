import { Metadata } from "next";
import EspaceEmployeClient from "./EspaceEmployeClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
  title: "Recrutement agents de nettoyage au Maroc | Agence Ménage",
  description:
    "Déposez votre candidature : femme de ménage, agent de nettoyage, vitrier, machiniste et housekeeping à Casablanca, Rabat, Marrakech et au Maroc.",
  keywords: [
    "recrutement femme de ménage Maroc",
    "emploi nettoyage Casablanca",
    "emploi agent de nettoyage Rabat",
    "offre emploi housekeeping Marrakech",
    "Agence Ménage recrutement",
  ],
  alternates: {
    canonical: "https://www.agencemenage.ma/espace-employe",
  },
  openGraph: {
    title: "Recrutement agents de nettoyage au Maroc | Agence Ménage",
    description:
      "Déposez votre candidature : femme de ménage, agent de nettoyage, vitrier, machiniste et housekeeping à Casablanca, Rabat, Marrakech et au Maroc.",
    url: "https://www.agencemenage.ma/espace-employe",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function EspaceEmployePage() {
  return (
    <>
      <JsonLdBreadcrumb
        items={[
          { name: "Accueil", url: "/" },
          { name: "Recrutement", url: "/espace-employe" },
        ]}
      />
      <EspaceEmployeClient />
    </>
  );
}
