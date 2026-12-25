"use client";

import React from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileServiceDock from "@/components/MobileServiceDock";
import { BlogPost, normalizeMediaUrl } from "@/lib/api";
import { extractRelatedServices, formatBlogDate, resolveArticlePrimaryCta } from "@/lib/blogUtils";
import { sanitizeHtml } from "@/lib/sanitizeHtml";

interface BlogArticleClientProps {
  initialPost: BlogPost;
}

export default function BlogArticleClient({ initialPost }: BlogArticleClientProps) {
  const post = initialPost;
  const publishedDate = formatBlogDate(post.published_at || post.created_at);
  const categoryLabel = post.category_name || post.category_details?.name || "Guide pratique";
  const authorLabel =
    (typeof post.author_display_name === "string" && post.author_display_name.trim()) ||
    (typeof post.author_name === "string" && post.author_name.trim()) ||
    "Équipe Agence Ménage";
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

  const relatedServices = extractRelatedServices(post.related_services);
  const primaryCta = resolveArticlePrimaryCta(post);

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
            <article className="blogArticle">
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
                    width={960}
                    height={420}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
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

              {(/airbnb/i.test(`${post.slug} ${post.title}`) &&
                /conciergerie/i.test(rawContent)) && (
                <p
                  role="note"
                  style={{
                    marginTop: 18,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid var(--line)",
                    background: "#f7faf9",
                    fontSize: 13,
                    color: "var(--ink)",
                  }}
                >
                  <strong>Précision fiscale :</strong> les tarifs dédiés aux conciergeries et
                  professionnels sont exprimés en <strong>DH HT</strong> (les tarifs particuliers
                  hôtes restent inchangés).
                </p>
              )}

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
                          width={480}
                          height={200}
                          loading="lazy"
                          decoding="async"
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

              {/* C18 / A05 : Signature auteur & présentation courte de l'expertise */}
              <aside
                aria-label="À propos de l'auteur"
                style={{
                  marginTop: 28,
                  padding: "16px 18px",
                  borderRadius: 14,
                  border: "1px solid var(--line)",
                  background: "var(--mint2)",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                }}
              >
                <strong style={{ display: "block", marginBottom: 4, color: "var(--ink)" }}>
                  Rédigé par {authorLabel}
                </strong>
                <p style={{ margin: 0, color: "var(--muted)" }}>
                  Les équipes opérationnelles, commerciales et qualité d’Agence Ménage partagent
                  leurs méthodes de terrain pour l’entretien résidentiel, les locations courte durée
                  Airbnb et la propreté des locaux professionnels à Casablanca, Rabat et Marrakech.
                </p>
              </aside>

              <div className="blogCTA">
                <h2>{primaryCta.heading}</h2>
                <p>{primaryCta.description}</p>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginTop: 14 }}>
                  <Link className="blogBtn" href={primaryCta.href}>
                    {primaryCta.ctaLabel} →
                  </Link>
                  <Link
                    className="blogBtn"
                    href="/contact"
                    style={{
                      background: "transparent",
                      color: "#ffffff",
                      border: "1px solid rgba(255,255,255,0.45)",
                    }}
                  >
                    Contacter notre équipe
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer />
      <MobileServiceDock
        mode="commercial"
        audience={primaryCta.audience}
        ctaLabel={primaryCta.dockLabel}
        ctaHref={primaryCta.href}
        bookingService={primaryCta.bookingService}
        waMessage={primaryCta.waMessage}
      />
    </div>
  );
}
