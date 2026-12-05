import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/api";
import BlogArticleClient from "./BlogArticleClient";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    return {
      title: "Article introuvable | Agence Ménage",
      robots: { index: false, follow: false },
    };
  }

  const ogImage = post.featured_image || "/og-main.png";

  return {
    title: `${post.title} | Agence Ménage`,
    description:
      post.excerpt ||
      "Conseils et guides pratiques d’entretien et de nettoyage professionnel au Maroc par Agence Ménage.",
    alternates: {
      canonical: `/blog/${params.slug}`,
      languages: {
        "fr-MA": `/blog/${params.slug}`,
        "x-default": `/blog/${params.slug}`,
      },
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `https://www.agencemenage.ma/blog/${params.slug}`,
      type: "article",
      publishedTime: post.published_at || post.created_at || undefined,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
  };
}

export default async function BlogArticlePage(props: Props) {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const authorName =
    post.author_name || post.author_details?.full_name || "Équipe Agence Ménage";
  const categoryName =
    post.category_name || post.category_details?.name || "Conseils d’entretien";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    articleSection: categoryName,
    datePublished: post.published_at || post.created_at || undefined,
    image: post.featured_image || "https://www.agencemenage.ma/og-main.png",
    author: {
      "@type": "Organization",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Agence Ménage",
      url: "https://www.agencemenage.ma",
      logo: {
        "@type": "ImageObject",
        url: "https://www.agencemenage.ma/logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.agencemenage.ma/blog/${post.slug}`,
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
          { name: post.title, url: `/blog/${post.slug}` },
        ]}
      />
      <BlogArticleClient initialPost={post} />
    </>
  );
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}
