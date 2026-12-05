import { Metadata } from "next";
import MenageAirbnbClient from "./MenageAirbnbClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
    title: "Ménage Airbnb et conciergeries à Casablanca, Rabat et Marrakech | Agence Ménage",
    description:
        "Ménage entre voyageurs, tarifs par logement pour hôtes et conciergeries. Casablanca, Rabat et Marrakech. Linge et réassort à Casablanca. Contactez un chargé de compte.",
    alternates: {
        canonical: "/services/menage-airbnb",
        languages: {
            "fr-MA": "/services/menage-airbnb",
            "x-default": "/services/menage-airbnb",
        },
    },
    openGraph: {
        title: "Ménage Airbnb et conciergeries à Casablanca, Rabat et Marrakech | Agence Ménage",
        description:
            "Ménage entre voyageurs, tarifs par logement pour hôtes et conciergeries à Casablanca, Rabat et Marrakech. Linge et réassort à Casablanca.",
        url: "https://www.agencemenage.ma/services/menage-airbnb",
        type: "website",
        images: [
            {
                url: "/og-main.png",
                width: 1200,
                height: 630,
                alt: "Ménage Airbnb et conciergeries — Agence Ménage",
            },
        ],
    },
};

export default function MenageAirbnbPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Service",
        serviceType: "Ménage Airbnb et conciergeries",
        provider: {
            "@id": "https://www.agencemenage.ma/#organization",
        },
        areaServed: ["Casablanca", "Rabat", "Marrakech"],
        description:
            "Service de ménage entre deux voyageurs pour hôtes et conciergeries Airbnb à Casablanca, Rabat et Marrakech (service linge à Casablanca).",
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
                    { name: "Ménage Airbnb et conciergeries", url: "/services/menage-airbnb" },
                ]}
            />
            <MenageAirbnbClient />
        </>
    );
}
