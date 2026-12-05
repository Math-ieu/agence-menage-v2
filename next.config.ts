import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const cspDirectives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src 'self'${isDev ? " http://localhost:8000 http://127.0.0.1:8000" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://www.google.com https://api.agencemenage.ma https://*.agencemenage.ma https://*.railway.app data: blob:`,
    `connect-src 'self'${isDev ? " http://localhost:8000 http://127.0.0.1:8000" : ""} https://api.agencemenage.ma https://*.agencemenage.ma https://*.railway.app https://www.google-analytics.com https://www.googletagmanager.com https://www.google.com https://challenges.cloudflare.com`,
    "frame-src 'self' https://www.google.com https://maps.google.com https://challenges.cloudflare.com https://www.googletagmanager.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
    poweredByHeader: false,
    images: {
        formats: ["image/avif", "image/webp"],
    },
    experimental: {
        optimizeCss: true,
        optimizePackageImports: [
            "lucide-react",
            "recharts",
            "date-fns",
            "embla-carousel-react",
            "embla-carousel-autoplay",
        ],
    },
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    {
                        key: "X-Frame-Options",
                        value: "DENY",
                    },
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff",
                    },
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    {
                        key: "Strict-Transport-Security",
                        value: "max-age=31536000; includeSubDomains",
                    },
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=(), payment=()",
                    },
                    {
                        key: "Content-Security-Policy",
                        value: cspDirectives,
                    },
                ],
            },
            {
                source: "/assets/(.*)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: "/cdn-cgi/l/:path*",
                destination: "/contact",
                permanent: false,
            },
            {
                source: "/services/particulier/menage-demenagement",
                destination: "/",
                permanent: true,
            },
            {
                source: "/services/particulier/menage-airbnb",
                destination: "/services/menage-airbnb",
                permanent: true,
            },
            {
                source: "/services/airbnb",
                destination: "/services/menage-airbnb",
                permanent: true,
            },
            {
                source: "/services/entreprise/placement",
                destination: "/services/entreprise/gestion-rh",
                permanent: true,
            },
            {
                source: "/politique-de-confidentialite",
                destination: "/confidentialite",
                permanent: true,
            },
            {
                source: "/merci",
                destination: "/",
                permanent: true,
            },
            {
                source: "/contact/merci",
                destination: "/contact",
                permanent: true,
            },
            {
                source: "/services/particulier/menage-demenagement/merci",
                destination: "/",
                permanent: true,
            },
            {
                source: "/services/particulier/menage-airbnb/merci",
                destination: "/services/menage-airbnb",
                permanent: true,
            },
            {
                source: "/services/entreprise/placement/merci",
                destination: "/services/entreprise/gestion-rh",
                permanent: true,
            },
            {
                source: "/services/menage-airbnb/merci",
                destination: "/services/menage-airbnb",
                permanent: true,
            },
            {
                source: "/services/:audience/:service/merci",
                destination: "/services/:audience/:service",
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
