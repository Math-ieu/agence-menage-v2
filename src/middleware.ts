import { NextRequest, NextResponse } from "next/server";
import { LEGACY_BLOG_REDIRECT_MAP } from "@/constants/legacy-blog-redirects";

const PROD_HOSTS = new Set(["agencemenage.ma", "www.agencemenage.ma"]);
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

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

function isProductionRequest(req: NextRequest): boolean {
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  if (PROD_HOSTS.has(hostHeader)) {
    return true;
  }
  return process.env.NEXT_PUBLIC_SITE_ENV === "production" && !hostHeader.endsWith(".vercel.app") && hostHeader !== "testsiteweb.agencemenage.ma";
}

function isLocalhost(req: NextRequest): boolean {
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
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
          "WWW-Authenticate": 'Basic realm="Preproduction Agence Menage"',
          "X-Robots-Tag": "noindex, nofollow, noarchive",
          "Cache-Control": "private, no-store",
        },
      });
    }
  }

  // Service arrêté : renvoyer 410 Gone (AM44 / 7.2)
  if (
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

  // C06 / A03 Option B : Migration des 7 anciennes URL de blog historiques (SEO-26 à SEO-32)
  // Préserve HTTP 200 si l'article est publié dans le CMS ; sinon 301 individualisée vers l'équivalent.
  if (normalizedPath.startsWith("/blog/")) {
    const slug = normalizedPath.slice("/blog/".length);
    if (slug === "tarif-menage-airbnb-maroc-preprod") {
      const redirectRes = NextResponse.redirect(
        new URL("/blog/tarif-menage-airbnb-maroc", req.url),
        { status: 301 }
      );
      if (!isProd) {
        redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      }
      return redirectRes;
    }
    const fallbackDestination = LEGACY_BLOG_REDIRECT_MAP[slug];
    if (fallbackDestination) {
      const existsInCms = await checkLegacyBlogPublished(slug);
      if (!existsInCms) {
        const redirectRes = NextResponse.redirect(new URL(fallbackDestination, req.url), {
          status: 301,
        });
        if (!isProd) {
          redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        }
        return redirectRes;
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
