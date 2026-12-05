import { NextRequest, NextResponse } from "next/server";

const PROD_HOSTS = new Set(["agencemenage.ma", "www.agencemenage.ma"]);

function isProductionRequest(req: NextRequest): boolean {
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  if (PROD_HOSTS.has(hostHeader)) {
    return true;
  }
  return process.env.NEXT_PUBLIC_SITE_ENV === "production" && !hostHeader.endsWith(".vercel.app") && hostHeader !== "testsiteweb.agencemenage.ma";
}

function isLocalhost(req: NextRequest): boolean {
  const hostHeader = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  return hostHeader === "localhost" || hostHeader === "127.0.0.1";
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Service arrêté : renvoyer 410 Gone (AM44 / 7.2)
  if (
    pathname === "/services/particulier/garde-malade" ||
    pathname.startsWith("/services/particulier/garde-malade/")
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

  const isProd = isProductionRequest(req);

  if (!isProd) {
    const authUser = process.env.PREPROD_BASIC_AUTH_USER;
    const authPass = process.env.PREPROD_BASIC_AUTH_PASS;

    if (authUser && authPass && !isLocalhost(req)) {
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
          },
        });
      }
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.svg|favicon-96x96.png|apple-touch-icon.png|site.webmanifest).*)"],
};
