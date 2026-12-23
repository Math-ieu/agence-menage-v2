import { NextRequest, NextResponse } from "next/server";
import { LEGACY_BLOG_REDIRECT_MAP } from "@/constants/legacy-blog-redirects";

const PROD_HOSTS = new Set(["agencemenage.ma", "www.agencemenage.ma"]);
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

/**
 * Redirections permanentes HTTP 301 centralisées après le contrôle Basic Auth de préproduction (C04)
 * et après le 410 Gone de garde-malade, afin d'émettre un vrai code 301 (et non 308),
 * de préserver les paramètres UTM/gclid/obref et d'éviter toute chaîne vers une 404.
 */
const STATIC_301_REDIRECTS: Record<string, string> = {
  // C17 : ancien slug préprod
  "/blog/tarif-menage-airbnb-maroc-preprod": "/blog/tarif-menage-airbnb-maroc",
  // Ancienne route politique de confidentialité
  "/politique-de-confidentialite": "/confidentialite",
  // Anciennes pages /merci (pas de conversion par visite directe)
  "/merci": "/",
  "/contact/merci": "/contact",
  // Anciennes routes Airbnb
  "/services/airbnb": "/services/menage-airbnb",
  "/services/particulier/menage-airbnb": "/services/menage-airbnb",
  "/services/particulier/menage-airbnb/merci": "/services/menage-airbnb",
  "/services/menage-airbnb/merci": "/services/menage-airbnb",
  // Ancienne route Placement -> Gestion RH (A16 / RC4-N02 : inclut route courte /placement)
  "/placement": "/services/entreprise/gestion-rh",
  "/placement/merci": "/services/entreprise/gestion-rh",
  "/services/entreprise/placement": "/services/entreprise/gestion-rh",
  "/services/entreprise/placement/merci": "/services/entreprise/gestion-rh",
  // Ancienne route Grand ménage bureaux -> Ménage de bureaux
  "/services/entreprise/grand-menage-bureaux": "/services/entreprise/menage-bureaux",
  "/services/entreprise/grand-menage-bureaux/merci": "/services/entreprise/menage-bureaux",
  // Ancienne route Nettoyage urgence -> Post-sinistre particuliers
  "/services/particulier/nettoyage-urgence": "/services/particulier/menage-post-sinistre",
  "/services/particulier/nettoyage-urgence/merci": "/services/particulier/menage-post-sinistre",
  // Ancienne route Ménage déménagement -> Grand ménage (arbitrage A11 / A16-D)
  "/services/particulier/menage-demenagement": "/services/particulier/grand-menage",
  "/services/particulier/menage-demenagement/merci": "/services/particulier/grand-menage",
  // Anciennes pages /merci des parcours actifs
  "/services/particulier/menage-standard/merci": "/services/particulier/menage-standard",
  "/services/particulier/grand-menage/merci": "/services/particulier/grand-menage",
  "/services/particulier/menage-fin-chantier/merci": "/services/particulier/menage-fin-chantier",
  "/services/particulier/menage-post-sinistre/merci": "/services/particulier/menage-post-sinistre",
  "/services/entreprise/menage-bureaux/merci": "/services/entreprise/menage-bureaux",
  "/services/entreprise/gestion-rh/merci": "/services/entreprise/gestion-rh",
  "/services/entreprise/gestion-360/merci": "/services/entreprise/gestion-360",
  "/services/entreprise/menage-fin-chantier/merci": "/services/entreprise/menage-fin-chantier",
  "/services/entreprise/menage-post-sinistre/merci": "/services/entreprise/menage-post-sinistre",
};

async function checkLegacyBlogPublished(slug: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `${API_URL}/api/public/blog/posts/${encodeURIComponent(slug)}/`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

function getHostHeader(req: NextRequest): string {
  return (req.headers.get("host") || "").split(":")[0].toLowerCase();
}

function isProductionRequest(req: NextRequest): boolean {
  const hostHeader = getHostHeader(req);
  if (PROD_HOSTS.has(hostHeader)) {
    return true;
  }
  return (
    process.env.NEXT_PUBLIC_SITE_ENV === "production" &&
    !hostHeader.endsWith(".vercel.app") &&
    hostHeader !== "testsiteweb.agencemenage.ma"
  );
}

function isLocalhost(req: NextRequest): boolean {
  const hostHeader = getHostHeader(req);
  if (hostHeader === "localhost" || hostHeader === "127.0.0.1") {
    return true;
  }
  // Autoriser l'accès sans Basic Auth sur réseau local privé (ex. test téléphone) uniquement en dev local
  if (process.env.NODE_ENV === "development") {
    if (
      hostHeader === "::1" ||
      hostHeader.endsWith(".local") ||
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostHeader) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostHeader) ||
      /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostHeader)
    ) {
      return true;
    }
  }
  return false;
}

function buildRedirect(
  req: NextRequest,
  destinationPath: string,
  status: 301 | 302,
  isProd: boolean
): NextResponse {
  const targetUrl = req.nextUrl.clone();
  targetUrl.pathname = destinationPath;
  const res = NextResponse.redirect(targetUrl, { status });
  if (!isProd) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const hostHeader = getHostHeader(req);
  const isProd = isProductionRequest(req);

  // C04 : En préproduction (hors localhost), authentification requise AVANT tout routage/redirection
  if (!isProd && !isLocalhost(req)) {
    const authUser = (process.env.PREPROD_BASIC_AUTH_USER || "").trim();
    const authPass = (process.env.PREPROD_BASIC_AUTH_PASS || "").trim();

    if (!authUser || !authPass) {
      return new NextResponse(
        "Accès préproduction verrouillé (authentification requise — configurez PREPROD_BASIC_AUTH_USER et PREPROD_BASIC_AUTH_PASS).",
        {
          status: 401,
          headers: {
            "WWW-Authenticate": 'Basic realm="Preproduction Agence Menage"',
            "X-Robots-Tag": "noindex, nofollow, noarchive",
            "Cache-Control": "private, no-store",
          },
        }
      );
    }

    const authHeader = req.headers.get("authorization");
    let authorized = false;

    if (authHeader && authHeader.startsWith("Basic ")) {
      try {
        const decoded = atob(authHeader.slice(6));
        const sepIndex = decoded.indexOf(":");
        if (sepIndex !== -1) {
          const user = decoded.slice(0, sepIndex);
          const pass = decoded.slice(sepIndex + 1);
          authorized = user === authUser && pass === authPass;
        }
      } catch {
        authorized = false;
      }
    }

    if (!authorized) {
      return new NextResponse("Authentification requise (Préproduction Agence Ménage).", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Preproduction Agence Ménage"',
          "X-Robots-Tag": "noindex, nofollow, noarchive",
          "Cache-Control": "private, no-store",
        },
      });
    }
  }

  // T07 : Redirection canonique apex agencemenage.ma -> https://www.agencemenage.ma (HTTP 301, 1 seul saut si URL historique)
  if (hostHeader === "agencemenage.ma") {
    const destPath = STATIC_301_REDIRECTS[normalizedPath] || pathname;
    const canonicalTarget = new URL(
      `https://www.agencemenage.ma${destPath}${req.nextUrl.search}`
    );
    return NextResponse.redirect(canonicalTarget, { status: 301 });
  }

  // Service arrêté : renvoyer 410 Gone directement (A16 / RC4-N02 : inclut /garde-malade et /services/particulier/garde-malade)
  if (
    normalizedPath === "/garde-malade" ||
    normalizedPath.startsWith("/garde-malade/") ||
    normalizedPath === "/services/particulier/garde-malade" ||
    normalizedPath.startsWith("/services/particulier/garde-malade/")
  ) {
    return new NextResponse(
      `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Prestation non proposée | Agence Ménage</title></head><body style="font-family:system-ui,sans-serif;max-width:640px;margin:64px auto;padding:0 20px;color:#173d37"><h1>Cette prestation n’est plus proposée</h1><p>Agence Ménage concentre ses services sur le ménage à domicile, le grand ménage, la fin de chantier, le ménage Airbnb et les solutions entreprises.</p><p><a href="/" style="color:#007e6d;font-weight:700">Retour à l’accueil →</a></p></body></html>`,
      {
        status: 410,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      }
    );
  }

  // Obfuscation e-mail Cloudflare historique -> /contact (302)
  if (normalizedPath.startsWith("/cdn-cgi/l/")) {
    return buildRedirect(req, "/contact", 302, isProd);
  }

  // Redirections permanentes HTTP 301 exactes (anciennes URLs + /merci)
  const staticDestination = STATIC_301_REDIRECTS[normalizedPath];
  if (staticDestination) {
    return buildRedirect(req, staticDestination, 301, isProd);
  }

  // C06 / A03 Option B : Migration des 7 anciennes URL de blog historiques (SEO-26 à SEO-32)
  // Préserve HTTP 200 si l'article est publié dans le CMS ; sinon 301 individualisée vers l'équivalent.
  if (normalizedPath.startsWith("/blog/")) {
    const slug = normalizedPath.slice("/blog/".length);
    const fallbackDestination = LEGACY_BLOG_REDIRECT_MAP[slug];
    if (fallbackDestination) {
      const existsInCms = await checkLegacyBlogPublished(slug);
      if (!existsInCms) {
        return buildRedirect(req, fallbackDestination, 301, isProd);
      }
    }
  }

  const res = NextResponse.next();
  if (!isProd) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.svg|favicon-96x96.png|apple-touch-icon.png|site.webmanifest).*)"],
};
