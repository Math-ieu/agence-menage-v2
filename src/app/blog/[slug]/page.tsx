import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getBlogPostBySlug, normalizeMediaUrl } from "@/lib/api";
import { LEGACY_BLOG_REDIRECT_MAP } from "@/constants/legacy-blog-redirects";
import BlogArticleClient from "./BlogArticleClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

const APPROVED_MEDIA_HOSTS_PROD = new Set([
  "www.agencemenage.ma",
  "agencemenage.ma",
  "agencemenage-api.up.railway.app",
]);

const APPROVED_MEDIA_HOSTS_PREPROD = new Set([
  ...APPROVED_MEDIA_HOSTS_PROD,
  "testsiteweb.agencemenage.ma",
  "agence-menage-api-preproduction.up.railway.app",
]);

function resolveSafeOgImage(raw: unknown): string {
  const trimmed = normalizeMediaUrl(raw);
  if (!trimmed) return "/og-main.png";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed, "https://www.agencemenage.ma");
    const isProd = process.env.NEXT_PUBLIC_SITE_ENV === "production";
    const allowedHosts = isProd ? APPROVED_MEDIA_HOSTS_PROD : APPROVED_MEDIA_HOSTS_PREPROD;
    if (
      (parsed.protocol === "https:" || (!isProd && parsed.protocol === "http:")) &&
      allowedHosts.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
  } catch {
    return "/og-main.png";
  }
  return "/og-main.png";
}

function resolvePublicAuthor(post: { author_display_name?: unknown; author_name?: unknown }): string {
  const candidates = [post.author_display_name, post.author_name];
  for (const c of candidates) {
    if (typeof c === "string") {
      const trimmed = c.trim();
      if (trimmed && !trimmed.toLowerCase().startsWith("mathieu")) {
        return trimmed;
      }
    }
  }
  return "Équipe Agence Ménage";
}

function safeIsoDate(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : raw;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const post = await getBlogPostBySlug(params?.slug || "");

  if (!post) {
    return {
      title: "Article introuvable | Agence Ménage",
      robots: { index: false, follow: false },
    };
  }

  const baseTitle = (typeof post.title === "string" && post.title.trim()) || "Article | Agence Ménage";
  const seoTitle = (typeof post.meta_title === "string" && post.meta_title.trim()) || `${baseTitle} | Agence Ménage`;
  const description =
    (typeof post.meta_description === "string" && post.meta_description.trim()) ||
    (typeof post.excerpt === "string" && post.excerpt.trim()) ||
    "Conseils et guides pratiques d’entretien et de nettoyage professionnel au Maroc par Agence Ménage.";
  const authorName = resolvePublicAuthor(post);
  const ogImage = resolveSafeOgImage(post.featured_image);
  const canonicalSlug = encodeURIComponent((post.slug || params.slug || "").trim());
  const publishedTime = safeIsoDate(post.published_at || post.created_at);

  return {
    title: seoTitle,
    description,
    authors: [{ name: authorName }],
    alternates: {
      canonical: `/blog/${canonicalSlug}`,
      languages: {
        "fr-MA": `/blog/${canonicalSlug}`,
        "x-default": `/blog/${canonicalSlug}`,
      },
    },
    openGraph: {
      title: baseTitle,
      description,
      url: `https://www.agencemenage.ma/blog/${canonicalSlug}`,
      type: "article",
      publishedTime,
      authors: [authorName],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: baseTitle,
        },
      ],
    },
  };
}

export default async function BlogArticlePage(props: Props) {
  const params = await props.params;
  const slug = (params?.slug || "").trim();
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    const legacyTarget = LEGACY_BLOG_REDIRECT_MAP[slug];
    if (legacyTarget) {
      permanentRedirect(legacyTarget);
    }
    notFound();
  }

  const postTitle =
    (typeof post.title === "string" && post.title.trim()) || "Article Agence Ménage";
  const postSlug = (post.slug || params.slug || "").trim();
  const authorName = resolvePublicAuthor(post);
  const isDefaultTeamAuthor = authorName.toLowerCase() === "équipe agence ménage";
  const categoryName =
    post.category_name || post.category_details?.name || "Conseils d’entretien";
  const resolvedImage = resolveSafeOgImage(post.featured_image);
  const fullImage = resolvedImage.startsWith("http")
    ? resolvedImage
    : `https://www.agencemenage.ma${resolvedImage}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: postTitle,
    description:
      (typeof post.excerpt === "string" && post.excerpt.trim()) || undefined,
    articleSection: categoryName,
    datePublished: safeIsoDate(post.published_at || post.created_at),
    image: fullImage,
    author: {
      "@type": isDefaultTeamAuthor ? "Organization" : "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Agence Ménage",
      url: "https://www.agencemenage.ma",
      logo: {
        "@type": "ImageObject",
        url: "https://www.agencemenage.ma/assets/logo-agence-menage.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.agencemenage.ma/blog/${postSlug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <JsonLdBreadcrumb
        items={[
          { name: "Accueil", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: postTitle, url: `/blog/${postSlug}` },
        ]}
      />
      <BlogArticleClient initialPost={{ ...post, author_name: authorName, author_display_name: authorName === "Équipe Agence Ménage" ? "" : authorName }} />
    </>
  );
}
