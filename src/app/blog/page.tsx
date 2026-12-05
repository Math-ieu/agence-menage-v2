import { Metadata } from "next";
import { getBlogPosts } from "@/lib/api";
import BlogClientPage from "./BlogClientPage";
import JsonLdBreadcrumb from "@/components/seo/JsonLdBreadcrumb";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Conseils ménage, nettoyage et entretien au Maroc | Agence Ménage",
  description:
    "Guides pour particuliers et entreprises : entretien, grand ménage, nettoyage après travaux, Airbnb et gestion de la propreté.",
  alternates: {
    canonical: "https://www.agencemenage.ma/blog",
  },
  openGraph: {
    title: "Conseils ménage, nettoyage et entretien au Maroc | Agence Ménage",
    description:
      "Guides pour particuliers et entreprises : entretien, grand ménage, nettoyage après travaux, Airbnb et gestion de la propreté.",
    url: "https://www.agencemenage.ma/blog",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return (
    <>
      <JsonLdBreadcrumb
        items={[
          { name: "Accueil", url: "/" },
          { name: "Blog", url: "/blog" },
        ]}
      />
      <BlogClientPage initialPosts={posts} />
    </>
  );
}
