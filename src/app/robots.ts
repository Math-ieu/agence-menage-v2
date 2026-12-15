import type { MetadataRoute } from "next";

/**
 * C19 / Arbitrage A06 Option A :
 * - En préproduction : blocage complet de l'indexation (`Disallow: /`).
 * - En production : ouverture maximale des contenus publics aux robots légitimes de recherche
 *   et d'entraînement IA (cohérent avec Cloudflare), tout en protégeant les routes privées/techniques.
 */
const ALLOWED_PUBLIC_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "Claude-SearchBot",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
] as const;

const PUBLIC_DISALLOW_PATHS = [
  "/api/",
  "/admin/",
  "/services/particulier/garde-malade",
];

export default function robots(): MetadataRoute.Robots {
  const isProd =
    process.env.NEXT_PUBLIC_SITE_ENV === "production" ||
    (process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_ENV !== "preprod");

  if (!isProd) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      ...ALLOWED_PUBLIC_BOTS.map((bot) => ({
        userAgent: bot,
        allow: "/",
        disallow: PUBLIC_DISALLOW_PATHS,
      })),
      {
        userAgent: "*",
        allow: "/",
        disallow: PUBLIC_DISALLOW_PATHS,
      },
    ],
    sitemap: "https://www.agencemenage.ma/sitemap.xml",
    host: "https://www.agencemenage.ma",
  };
}
