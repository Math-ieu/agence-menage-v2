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

function resolveSafeOgImage(raw: unknown): string {
  const trimmed = normalizeMediaUrl(raw);
  if (!trimmed) return "/og-main.png";
  try {
    const parsed = new URL(trimmed, "https://www.agencemenage.ma");
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed.startsWith("/") ? trimmed : parsed.toString();
    }
  } catch {
    return "/og-main.png";
  }
  return "/og-main.png";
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
  const authorName =
    (typeof post.author_display_name === "string" && post.author_display_name.trim()) ||
    (typeof post.author_name === "string" && post.author_name.trim()) ||
    "Équipe Agence Ménage";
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
  const authorName =
    (typeof post.author_display_name === "string" && post.author_display_name.trim()) ||
    (typeof post.author_name === "string" && post.author_name.trim()) ||
    "Équipe Agence Ménage";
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
      <BlogArticleClient initialPost={post} />
    </>
  );
}
