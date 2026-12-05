"use client";

import React from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BlogPost, normalizeMediaUrl } from "@/lib/api";
import { sanitizeHtml } from "@/lib/sanitizeHtml";

interface BlogArticleClientProps {
  initialPost: BlogPost;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr || typeof dateStr !== "string") return "";
  try {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  } catch {
    return "";
  }
}

function resolveServiceHref(name: string, explicitUrl?: string): string {
  if (typeof explicitUrl === "string" && explicitUrl.trim() && explicitUrl !== "#") {
    const u = explicitUrl.trim();
    if (u === "/services/entreprise/nettoyage-fin-chantier") {
      return "/services/entreprise/menage-fin-chantier";
    }
    if (u === "/services/entreprise/placement") {
      return "/services/entreprise/gestion-rh";
    }
    if (u === "/services/entreprise") {
      return "/entreprise";
    }
    return u;
  }
  const n = (name || "").toLowerCase();
  if (n.includes("airbnb")) return "/services/menage-airbnb";
  if (n.includes("b2b") && n.includes("chantier")) return "/services/entreprise/menage-fin-chantier";
  if (n.includes("chantier")) return "/services/particulier/menage-fin-chantier";
  if (n.includes("sinistre") && (n.includes("entreprise") || n.includes("b2b"))) {
    return "/services/entreprise/menage-post-sinistre";
  }
  if (n.includes("sinistre")) return "/services/particulier/menage-post-sinistre";
  if (n.includes("360") || n.includes("complet")) return "/services/entreprise/gestion-360";
  if (n.includes("rh") || n.includes("placement")) return "/services/entreprise/gestion-rh";
  if (n.includes("bureau")) return "/services/entreprise/menage-bureaux";
  if (n.includes("grand")) return "/services/particulier/grand-menage";
  if (n.includes("déménagement") || n.includes("demenagement")) {
    return "/services/particulier/grand-menage";
  }
  if (n.includes("standard") || n.includes("domicile")) return "/services/particulier/menage-standard";
  return "/contact";
}

export default function BlogArticleClient({ initialPost }: BlogArticleClientProps) {
  const post = initialPost;
  const publishedDate = formatDate(post.published_at || post.created_at);
  const categoryLabel = post.category_name || post.category_details?.name || "Guide pratique";
  const authorLabel = post.author_name || post.author_details?.full_name || "Équipe Agence Ménage";
  const rawContent = typeof post.content === "string" ? post.content : "";
  const featuredImageUrl = normalizeMediaUrl(post.featured_image);

  const tags = Array.from(
    new Set(
      (Array.isArray(post.tags) ? (post.tags as unknown[]) : [])
        .map((t) => {
          if (typeof t === "string") return t.trim();
          if (t && typeof t === "object" && "name" in t && typeof t.name === "string") {
            return t.name.trim();
          }
          return "";
        })
        .filter(Boolean)
    )
  );

  const gallery = (Array.isArray(post.gallery) ? post.gallery : [])
    .filter((item) => item && typeof item === "object" && normalizeMediaUrl(item.image))
    .map((item) => ({
      ...item,
      image: normalizeMediaUrl(item.image),
    }));

  const relatedServices = (() => {
    const seen = new Set<string>();
    const out: Array<{ name: string; href: string }> = [];
    const list: unknown[] = Array.isArray(post.related_services) ? post.related_services : [];
    for (const item of list) {
      if (!item) continue;
      let rawName = "";
      let rawUrl: string | undefined;
      if (typeof item === "string") {
        rawName = item;
      } else if (typeof item === "object") {
        const obj = item as { name?: unknown; label?: unknown; url?: unknown };
        if (typeof obj.name === "string") rawName = obj.name;
        else if (typeof obj.label === "string") rawName = obj.label;
        if (typeof obj.url === "string") rawUrl = obj.url;
      }
      if (!rawName.trim()) continue;
      const cleanName = rawName.trim();
      const lower = cleanName.toLowerCase();
      if (lower.includes("garde malade") || lower.includes("auxiliaire de vie") || lower.includes("demenagement") || lower.includes("déménagement")) {
        continue;
      }
      if (seen.has(lower)) continue;
      seen.add(lower);
      out.push({
        name: cleanName,
        href: resolveServiceHref(cleanName, rawUrl),
      });
    }
    return out;
  })();

  const renderContent = (text: string) => {
    if (text.trim().startsWith("<")) {
      return (
        <div
          className="rich-text-content"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }}
        />
      );
    }

    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} style={{ height: 10 }} />;
      if (trimmed.startsWith("## ")) {
        return <h2 key={idx}>{trimmed.slice(3)}</h2>;
      }
      if (trimmed.startsWith("### ") || (trimmed.startsWith("**") && trimmed.endsWith("**"))) {
        const heading = trimmed.replace(/^###\s+/, "").replace(/\*\*/g, "");
        return <h3 key={idx}>{heading}</h3>;
      }
      if (trimmed.startsWith("- ")) {
        return (
          <ul key={idx}>
            <li>{trimmed.slice(2)}</li>
          </ul>
        );
      }
      const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={idx}>
          {parts.map((part, partIdx) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={partIdx}>{part.replace(/\*\*/g, "")}</strong>
            ) : (
              part
            )
          )}
        </p>
      );
    });
  };

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        <section className="blogHero">
          <div className="container">
            <Link className="blogBack" href="/blog">
              ← Retour aux guides
            </Link>
            <div>
              <span className="tag" style={{ textTransform: "uppercase" }}>
                {categoryLabel}
              </span>
            </div>
            <h1>{post.title}</h1>
            {post.excerpt && <p>{post.excerpt}</p>}
            <p className="blogNote">
              {authorLabel}
              {publishedDate ? ` · ${publishedDate}` : ""}
            </p>
          </div>
        </section>

        <section className="blogSection">
          <div className="container">
            <article
              className="blogArticle"
              style={
                post.banner_color
                  ? { borderTop: `5px solid ${post.banner_color}` }
                  : undefined
              }
            >
              {tags.length > 0 && (
                <div className="blogFilters" style={{ marginTop: 0, marginBottom: 20 }}>
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: 24,
                        padding: "5px 12px",
                        fontSize: 12,
                        color: "var(--muted)",
                        background: "var(--mint2)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {featuredImageUrl && (
                <figure style={{ margin: "0 0 22px" }}>
                  <img
                    src={featuredImageUrl}
                    alt={post.title}
                    style={{
                      width: "100%",
                      maxHeight: 420,
                      objectFit: "cover",
                      borderRadius: 14,
                      display: "block",
                    }}
                  />
                </figure>
              )}

              <div>{renderContent(rawContent)}</div>

              {gallery.length > 0 && (
                <div style={{ marginTop: 28 }}>
                  <h3>Galerie</h3>
                  <div
                    className="blogGrid"
                    style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
                  >
                    {gallery.map((item, idx) => (
                      <figure key={item.id ?? idx} style={{ margin: 0 }}>
                        <img
                          src={item.image}
                          alt={item.caption || post.title}
                          style={{
                            width: "100%",
                            height: 200,
                            objectFit: "cover",
                            borderRadius: 12,
                            display: "block",
                          }}
                        />
                        {item.caption && (
                          <figcaption className="blogNote" style={{ marginTop: 6 }}>
                            {item.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </div>
              )}

              {relatedServices.length > 0 && (
                <div style={{ marginTop: 28 }}>
                  <h3>Services associés</h3>
                  <div className="blogServices" style={{ marginTop: 12 }}>
                    {relatedServices.map((srv) => (
                      <Link key={srv.name} href={srv.href}>
                        {srv.name} →
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="blogCTA">
                <h2>Vous hésitez entre deux prestations ?</h2>
                <p>Décrivez votre besoin à notre équipe.</p>
                <Link className="blogBtn" href="/contact">
                  Contacter Agence Ménage
                </Link>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
