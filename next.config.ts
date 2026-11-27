import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    poweredByHeader: false,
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
                        value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://www.google.com https://api.agencemenage.ma https://*.agencemenage.ma https://*.railway.app data: blob:; connect-src 'self' https://api.agencemenage.ma https://*.agencemenage.ma https://*.railway.app https://www.google-analytics.com https://www.googletagmanager.com https://www.google.com https://challenges.cloudflare.com; frame-src 'self' https://www.google.com https://maps.google.com https://challenges.cloudflare.com https://www.googletagmanager.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: "/entreprise",
                destination: "/?audience=pro#services",
                permanent: true,
            },
            {
                source: "/cdn-cgi/l/:path*",
                destination: "/contact",
                permanent: false,
            },
            {
                source: "/services/particulier/menage-demenagement",
                destination: "/",
                permanent: false,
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
        ];
    },
};

export default nextConfig;
