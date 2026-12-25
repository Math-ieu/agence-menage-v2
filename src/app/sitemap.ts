import { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/api";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.agencemenage.ma";

  // Uniquement les 19 URLs canoniques 200 indexables (16 commerciales/éditoriales + 3 juridiques)
  const routes: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" }> = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
    { path: "/entreprise", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/particulier/menage-standard", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/particulier/grand-menage", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/particulier/menage-fin-chantier", priority: 0.85, changeFrequency: "monthly" },
    { path: "/services/menage-airbnb", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/particulier/menage-post-sinistre", priority: 0.8, changeFrequency: "monthly" },
    { path: "/services/entreprise/menage-bureaux", priority: 0.85, changeFrequency: "monthly" },
    { path: "/services/entreprise/gestion-rh", priority: 0.85, changeFrequency: "monthly" },
    { path: "/services/entreprise/gestion-360", priority: 0.85, changeFrequency: "monthly" },
    { path: "/services/entreprise/menage-fin-chantier", priority: 0.8, changeFrequency: "monthly" },
    { path: "/services/entreprise/menage-post-sinistre", priority: 0.8, changeFrequency: "monthly" },
    { path: "/a-propos", priority: 0.7, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
    { path: "/espace-employe", priority: 0.7, changeFrequency: "monthly" },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
    { path: "/mentions-legales", priority: 0.3, changeFrequency: "monthly" },
    { path: "/conditions-generales", priority: 0.3, changeFrequency: "monthly" },
    { path: "/confidentialite", priority: 0.3, changeFrequency: "monthly" },
  ];

  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const posts = await getBlogPosts();
    const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.published_at
        ? new Date(post.published_at)
        : new Date(post.created_at || Date.now()),
      changeFrequency: "weekly",
      priority: 0.7,
    }));
    return [...staticEntries, ...blogEntries];
  } catch {
    return staticEntries;
  }
}
