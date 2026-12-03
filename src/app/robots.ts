import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isProd =
    process.env.VERCEL_ENV === "production" ||
    process.env.NEXT_PUBLIC_SITE_ENV === "production";

  if (!isProd) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/contact/merci", "/merci", "/services/menage-airbnb/merci"],
    },
    sitemap: "https://www.agencemenage.ma/sitemap.xml",
  };
}
