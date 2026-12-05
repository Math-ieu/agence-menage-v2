import { Metadata } from "next";
import MenageFinChantierClient from "./MenageFinChantierClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
    title: "Nettoyage fin de chantier à Casablanca, Rabat et Marrakech | Agence Ménage",
    description:
        "Nettoyage après travaux à Casablanca, Rabat et Marrakech. À partir de 20 DH/m², minimum 1 500 DH. Demandez un devis personnalisé selon l’état de votre chantier.",
    alternates: {
        canonical: "/services/particulier/menage-fin-chantier",
        languages: {
            "fr-MA": "/services/particulier/menage-fin-chantier",
            "x-default": "/services/particulier/menage-fin-chantier",
        },
    },
    openGraph: {
        title: "Nettoyage fin de chantier à Casablanca, Rabat et Marrakech | Agence Ménage",
        description:
            "Nettoyage après travaux à Casablanca, Rabat et Marrakech. À partir de 20 DH/m², minimum 1 500 DH. Devis personnalisé selon l’état de votre chantier.",
        url: "https://www.agencemenage.ma/services/particulier/menage-fin-chantier",
        type: "website",
        images: [
            {
                url: "/og-main.png",
                width: 1200,
                height: 630,
                alt: "Nettoyage fin de chantier à Casablanca, Rabat et Marrakech — Agence Ménage",
            },
        ],
    },
};

export default function MenageFinChantier() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Service",
        serviceType: "Nettoyage fin de chantier",
        provider: {
            "@id": "https://www.agencemenage.ma/#organization",
        },
        areaServed: ["Casablanca", "Rabat", "Marrakech"],
        description:
            "Nettoyage après travaux à Casablanca, Rabat et Marrakech, sur devis personnalisé à partir de 20 DH/m² (minimum 1 500 DH).",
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
                    { name: "Nettoyage fin de chantier", url: "/services/particulier/menage-fin-chantier" },
                ]}
            />
            <MenageFinChantierClient />
        </>
    );
}
