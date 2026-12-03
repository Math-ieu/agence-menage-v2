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
