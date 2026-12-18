import { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import QueryProvider from "@/components/QueryProvider";
import ConsentGatedAnalytics from "@/components/ConsentGatedAnalytics";
import dynamic from "next/dynamic";
import { getSiteConfigServer } from "@/lib/site-config";
import { SiteConfigProvider } from "@/context/SiteConfigContext";

const GlobalMobileDock = dynamic(() => import("@/components/GlobalMobileDock"));
const ScrollToTop = dynamic(() => import("@/components/ScrollToTop"));
import TrackingScripts from "@/components/TrackingScripts";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import AttributionTracker from "@/components/AttributionTracker";

const isProductionIndexable =
    process.env.NEXT_PUBLIC_SITE_ENV === "production" ||
    (process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_ENV !== "preprod");

export const metadata: Metadata = {
    authors: [{ name: "Agence Ménage" }],
    title: {
        default: "Agence Ménage | Ménage à domicile Casablanca, Rabat et Marrakech — Solutions entreprises Maroc",
        template: "%s",
    },
    description: "Ménage à domicile à Casablanca, Rabat et Marrakech. Nettoyage professionnel local ; Gestion RH, 360° et Fin de chantier entreprises à l’échelle nationale sur étude. Réservation et devis.",
    openGraph: {
        title: "Agence Ménage | Ménage à domicile et solutions entreprises au Maroc",
        description: "Ménage à domicile à Casablanca, Rabat et Marrakech. Nettoyage professionnel local ; Gestion RH, 360° et Fin de chantier entreprises à l’échelle nationale sur étude.",
        type: "website",
        url: "https://www.agencemenage.ma",
        images: [
            {
                url: "/og-main.png",
                width: 1200,
                height: 630,
                alt: "Agence Ménage — Casablanca, Rabat et Marrakech",
            },
        ],
    },
    metadataBase: new URL("https://www.agencemenage.ma"),
    alternates: {
        canonical: "/", 
        languages: {
            "fr-MA": "/",
            "x-default": "/",
        },
    },
    robots: isProductionIndexable
        ? {
              index: true,
              follow: true,
          }
        : {
              index: false,
              follow: false,
          },
    verification: {
        google: "XlhIPJ8VqqCVLwwxTxrfm5aLsAt0N4PPgFu7U1apY_0",
    },
    icons: {
        icon: [
            { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
            { url: "/favicon.svg", type: "image/svg+xml" },
        ],
        shortcut: "/favicon.ico",
        apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const siteConfig = await getSiteConfigServer();

    return (
        <html lang="fr-MA" suppressHydrationWarning>
            <head>
                <meta name="google-site-verification" content="aIvUpt-vH6Kct-44tIJYPYciubL4YDEMnoc24z0MrJA" />
                {/* GTM-01 / GTM-04 : Initialisation synchrone Consent Mode v2 (4 signaux à denied) + variable environment AVANT tout tag / GTM */}
                <script
                    id="google-consent-default"
                    dangerouslySetInnerHTML={{
                        __html: `(function(){if(window.__amConsentDefaultInit)return;window.dataLayer=window.dataLayer||[];var h=(window.location&&window.location.hostname)||'';var env=(h==='agencemenage.ma'||h==='www.agencemenage.ma')?'production':'preprod';window.dataLayer.push({environment:env});function gtag(){window.dataLayer.push(arguments);}window.gtag=window.gtag||gtag;window.gtag('consent','default',{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'denied','wait_for_update':500});window.__amConsentDefaultInit=true;})();`,
                    }}
                />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
            </head>
            <body className="antialiased min-h-screen flex flex-col overflow-x-clip" suppressHydrationWarning>
                <a href="#main-content" className="skip-to-content">
                    Passer au contenu principal
                </a>
                <QueryProvider>
                    <SiteConfigProvider initialConfig={siteConfig}>
                        <TrackingScripts />
                        <Suspense fallback={null}>
                            <AttributionTracker />
                        </Suspense>
                        <TooltipProvider>
                            <ScrollToTop />
                            <GlobalMobileDock />
                            <div className="flex-1 w-full relative">
                                {children}
                            </div>
                            <Toaster />
                            <Sonner />
                            <CookieConsentBanner />
                            <ConsentGatedAnalytics />
                        </TooltipProvider>
                    </SiteConfigProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
