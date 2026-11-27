import { Metadata } from "next";
import HomeClient from "./HomeClient";
import { getSiteConfigServer } from "@/lib/site-config";
import { HOME_FAQ_ITEMS } from "@/constants/home-faq";

export async function generateMetadata(): Promise<Metadata> {
    const config = await getSiteConfigServer();
    const status = config.marrakech_status || "coming_soon";

    const title =
        status === "hidden"
            ? "Agence Ménage | Ménage à domicile Casablanca et Rabat — Solutions entreprises Maroc"
            : "Agence Ménage | Ménage à domicile Casablanca, Rabat et Marrakech — Solutions entreprises Maroc";

    const description =
        status === "active"
            ? "Ménage à domicile à Casablanca, Rabat et Marrakech. Nettoyage professionnel, Gestion RH et 360° dans tout le Maroc. Réservation en ligne et devis."
            : status === "hidden"
                ? "Ménage à domicile à Casablanca et Rabat. Nettoyage professionnel, Gestion RH et 360° dans tout le Maroc. Réservation en ligne et devis."
                : "Ménage à domicile à Casablanca et Rabat, ouverture de Marrakech en préparation. Nettoyage professionnel, Gestion RH et 360° dans tout le Maroc. Réservation et devis.";

    return {
        title,
        description,
        alternates: {
            canonical: "/",
            languages: {
                "fr-MA": "/",
                "x-default": "/",
            },
        },
        openGraph: {
            title,
            description,
            url: "https://www.agencemenage.ma",
            type: "website",
            images: [
                {
                    url: "/og-main.png",
                    width: 1200,
                    height: 630,
                    alt: "Agence Ménage — Ménage à domicile et nettoyage professionnel au Maroc",
                },
            ],
        },
    };
}

export default async function Home() {
    const config = await getSiteConfigServer();

    const areaServed: Array<Record<string, unknown>> = [
        {
            "@type": "City",
            "name": "Casablanca",
        },
        {
            "@type": "City",
            "name": "Rabat",
        },
    ];

    if (config.marrakech_status === "active") {
        areaServed.push({
            "@type": "City",
            "name": "Marrakech",
        });
    }

    areaServed.push({
        "@type": "GeoCircle",
        "geoMidpoint": {
            "@type": "GeoCoordinates",
            "latitude": "33.5912",
            "longitude": "-7.6331",
        },
        "geoRadius": "50km",
    });

    // Only real physical offices (Casablanca & Rabat) — never invent a Marrakech office address
    const localBusinessJsonLd = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "@id": "https://www.agencemenage.ma/#organization",
        "name": "Agence Ménage",
        "description":
            "Agence de ménage professionnelle au Maroc offrant des services de femmes de ménage qualifiées pour particuliers et entreprises.",
        "url": "https://www.agencemenage.ma",
        "telephone": config.phone_mobile_1_intl || config.phone_mobile_1 || "+212664226790",
        "email": config.email_contact || "contact@agencemenage.ma",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": config.bureau_casa_address || "36 Boulevard d'Anfa",
            "addressLocality": "Casablanca",
            "addressRegion": "Grand Casablanca",
            "addressCountry": "MA",
        },
        "department": [
            {
                "@type": "LocalBusiness",
                "name": config.bureau_rabat_label || "Bureau Rabat",
                "telephone": config.phone_mobile_1_intl || "+212664226790",
                "address": {
                    "@type": "PostalAddress",
                    "streetAddress":
                        config.bureau_rabat_address ||
                        "Avenue Hassan II, centre commercial Reda, porte G, appt. 49",
                    "addressLocality": "Rabat",
                    "addressRegion": "Rabat-Salé-Kénitra",
                    "addressCountry": "MA",
                },
            },
        ],
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": "33.5912",
            "longitude": "-7.6331",
        },
        "areaServed": areaServed,
        "priceRange": "MAD",
        "openingHoursSpecification": [
            {
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                ],
                "opens": "08:00",
                "closes": "18:00",
            },
        ],
        "sameAs": [
            config.facebook_url,
            config.instagram_url,
            config.tiktok_url,
        ].filter(Boolean),
        "founder": [
            {
                "@type": "Person",
                "name": "Mehdi HARIT",
            },
            {
                "@type": "Person",
                "name": "Julien COSTAN ZANON",
            },
        ],
    };

    const faqJsonLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": HOME_FAQ_ITEMS.map((item) => ({
            "@type": "Question",
            "name": item.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": item.answer,
            },
        })),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c") }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
            />
            <HomeClient />
        </>
    );
}
