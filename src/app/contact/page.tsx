import { Metadata } from "next";
import ContactClient from "./ContactClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const metadata: Metadata = {
    title: "Contact Agence Ménage | Devis, réservation et service client",
    description:
        "Contactez Agence Ménage à Casablanca, Rabat et Marrakech : ménage pour particuliers, nettoyage professionnel, devis entreprises et suivi des prestations.",
    alternates: {
        canonical: "/contact",
        languages: {
            "fr-MA": "/contact",
            "x-default": "/contact",
        },
    },
    openGraph: {
        title: "Contact Agence Ménage | Devis, réservation et service client",
        description:
            "Contactez Agence Ménage à Casablanca, Rabat et Marrakech : ménage pour particuliers, nettoyage professionnel, devis entreprises et suivi des prestations.",
        url: "https://www.agencemenage.ma/contact",
        type: "website",
        images: [
            {
                url: "/og-main.png",
                width: 1200,
                height: 630,
                alt: "Contactez Agence Ménage Casablanca, Rabat et Marrakech",
            },
        ],
    },
};

export default function ContactPage() {
    const contactJsonLd = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact Agence Ménage",
        url: "https://www.agencemenage.ma/contact",
        mainEntity: {
            "@id": "https://www.agencemenage.ma/#organization",
        },
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
            />
            <JsonLdBreadcrumb
                items={[
                    { name: "Accueil", url: "/" },
                    { name: "Contact", url: "/contact" },
                ]}
            />
            <ContactClient />
        </>
    );
}
