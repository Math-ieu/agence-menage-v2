"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BlogPost, getBlogPosts, normalizeMediaUrl } from "@/lib/api";
import { extractRelatedServices, formatBlogDate } from "@/lib/blogUtils";

interface BlogClientPageProps {
  initialPosts?: BlogPost[];
}

const OFFICIAL_BLOG_CATEGORIES = [
  "Ménage à domicile",
  "Grand ménage et entretien",
  "Nettoyage après travaux",
  "Airbnb et conciergeries",
  "Nettoyage professionnel",
  "Gestion du personnel de nettoyage",
];

const SERVICE_SHORTCUTS = [
  { label: "Ménage standard et abonnements", href: "/services/particulier/menage-standard" },
  { label: "Grand ménage", href: "/services/particulier/grand-menage" },
  { label: "Fin de chantier", href: "/services/particulier/menage-fin-chantier" },
  { label: "Airbnb et conciergeries", href: "/services/menage-airbnb" },
  { label: "Ménage de bureaux", href: "/services/entreprise/menage-bureaux" },
  { label: "Personnel de ménage dédié", href: "/services/entreprise/gestion-rh" },
  { label: "Nettoyage clé en main", href: "/services/entreprise/gestion-360" },
  { label: "Post-sinistre", href: "/services/particulier/menage-post-sinistre" },
];

export default function BlogClientPage({ initialPosts = [] }: BlogClientPageProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");

  // Rafraîchissement client pour refléter immédiatement les publications du back-office
  useEffect(() => {
    let active = true;
    getBlogPosts().then((fresh) => {
      if (active && Array.isArray(fresh) && fresh.length > 0) {
        setPosts(fresh);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // R-05 / A04 : masquer les catégories vides (afficher uniquement les catégories ayant au moins un article publié)
  const categories = useMemo(() => {
    const populated = new Set<string>();
    for (const post of posts) {
      const catName = (post.category_name || post.category_details?.name || "").trim();
      if (catName) {
        populated.add(catName);
      }
    }
    const ordered: string[] = [];
    for (const official of OFFICIAL_BLOG_CATEGORIES) {
      if (populated.has(official)) {
        ordered.push(official);
        populated.delete(official);
      }
    }
    for (const extra of populated) {
      ordered.push(extra);
    }
    return ["Tous", ...ordered];
  }, [posts]);

  // Seul l'article explicitement désigné "À la une" dans le back-office s'affiche en vedette
  const featuredPost = useMemo(
    () => posts.find((post) => Boolean(post.is_featured)) || null,
    [posts]
  );

  const featuredServices = useMemo(
    () => (featuredPost ? extractRelatedServices(featuredPost.related_services) : []),
    [featuredPost]
  );

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return posts.filter((post) => {
      const cat = (post.category_name || post.category_details?.name || "").trim();
      const matchesCategory = activeCategory === "Tous" || cat === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      const inTitle = (post.title || "").toLowerCase().includes(query);
      const inExcerpt = (post.excerpt || "").toLowerCase().includes(query);
      const inTags = Array.isArray(post.tags)
        ? post.tags.some((tag) => {
            const label = typeof tag === "string" ? tag : tag?.name || "";
            return typeof label === "string" && label.toLowerCase().includes(query);
          })
        : false;
      return inTitle || inExcerpt || inTags;
    });
  }, [posts, search, activeCategory]);

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        <section className="blogHero">
          <div className="container">
            <span className="tag">LE MAGAZINE AGENCE MÉNAGE</span>
            <h1>Conseils, guides et expertise du nettoyage</h1>
            <p>
              Des réponses concrètes pour entretenir votre logement, gérer vos locations et
              organiser la propreté de vos locaux professionnels.
            </p>
            <a className="blogBtn" href="#guides">
              Explorer nos guides
            </a>
          </div>
        </section>

        {featuredPost && (
          <section className="blogSection">
            <div className="container">
              <div className="blogFeature">
                <div>
                  <span className="blogKicker">GUIDE À LA UNE</span>
                  <h2
                    style={{
                      fontSize: "clamp(22px, 2.5vw, 30px)",
                      fontWeight: 800,
                      margin: "10px 0 12px",
                      lineHeight: 1.2,
                    }}
                  >
                    {featuredPost.title}
                  </h2>
                  <p style={{ color: "var(--muted)", marginBottom: featuredServices.length > 0 ? 12 : 18 }}>
                    {featuredPost.excerpt ||
                      "Découvrez nos recommandations pratiques étape par étape."}
                  </p>
                  {featuredServices.length > 0 && (
                    <div
                      className="blogCardServices"
                      style={{ marginBottom: 18 }}
                      aria-label="Services concernés"
                    >
                      {featuredServices.map((srv) => (
                        <Link key={srv.name} href={srv.href} className="blogServicePill">
                          {srv.name}
                        </Link>
                      ))}
                    </div>
                  )}
                  <Link className="blogBtn" href={`/blog/${featuredPost.slug}`}>
                    Lire l'article
                  </Link>
                </div>

                <div className="featureVisual">
                  {normalizeMediaUrl(featuredPost.featured_image) ? (
                    <img
                      src={normalizeMediaUrl(featuredPost.featured_image)}
                      alt={featuredPost.title}
                      width={640}
                      height={190}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      style={{
                        width: "100%",
                        height: 190,
                        objectFit: "cover",
                        borderRadius: 10,
                        marginBottom: 14,
                        display: "block",
                      }}
                    />
                  ) : null}
                  <span className="blogKicker" style={{ color: "#bce2d7", marginBottom: 8 }}>
                    GUIDE PRATIQUE
                  </span>
                  <strong style={{ fontSize: 20, lineHeight: 1.3 }}>
                    {featuredPost.title}
                  </strong>
                  <p style={{ marginTop: 10, fontSize: 13 }}>
                    {featuredPost.category_name ||
                      featuredPost.category_details?.name ||
                      "Agence Ménage"}
                    {formatBlogDate(featuredPost.published_at || featuredPost.created_at)
                      ? ` · ${formatBlogDate(featuredPost.published_at || featuredPost.created_at)}`
                      : ""}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="blogSection" id="guides">
          <div className="container">
            <h2>Explorez nos conseils</h2>

            <label htmlFor="blogSearch">Rechercher un sujet</label>
            <br />
            <input
              id="blogSearch"
              type="search"
              className="blogSearch"
              placeholder="Ex. Airbnb, bureaux, grand ménage"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="blogFilters" role="group" aria-label="Catégories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {posts.length > 0 ? (
              <>
                <p className="blogNote" id="blogCount" role="status" style={{ marginBottom: 16 }}>
                  {filteredPosts.length}{" "}
                  {filteredPosts.length > 1 ? "articles affichés" : "article affiché"}
                </p>

                {filteredPosts.length > 0 ? (
                  <div className="blogGrid">
                    {filteredPosts.map((post) => {
                      const cardServices = extractRelatedServices(post.related_services);
                      return (
                        <article key={post.id} className="blogCard">
                          {normalizeMediaUrl(post.featured_image) && (
                            <img
                              src={normalizeMediaUrl(post.featured_image)}
                              alt={post.title}
                              width={420}
                              height={155}
                              loading="lazy"
                              decoding="async"
                              style={{
                                width: "100%",
                                height: 155,
                                objectFit: "cover",
                                borderRadius: 10,
                                display: "block",
                              }}
                            />
                          )}
                          <span className="blogKicker">
                            {post.category_name ||
                              post.category_details?.name ||
                              "Ménage à domicile"}
                          </span>
                          <h3>{post.title}</h3>
                          <p>{post.excerpt}</p>
                          {cardServices.length > 0 && (
                            <div className="blogCardServices" aria-label="Services concernés">
                              {cardServices.map((srv) => (
                                <Link key={srv.name} href={srv.href} className="blogServicePill">
                                  {srv.name}
                                </Link>
                              ))}
                            </div>
                          )}
                          {(post.published_at || post.created_at) && (
                            <span className="blogNote">
                              {formatBlogDate(post.published_at || post.created_at)}
                            </span>
                          )}
                          <Link href={`/blog/${post.slug}`} className="blogCardReadMore">
                            Lire l'article →
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="blogEmpty" id="blogEmpty">
                    <p style={{ marginBottom: 12 }}>Aucun sujet ne correspond à votre recherche.</p>
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => {
                        setSearch("");
                        setActiveCategory("Tous");
                      }}
                    >
                      Afficher tous les guides
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="blogEmpty">
                <p style={{ margin: 0 }}>
                  Nos premiers guides pratiques sont en cours de publication.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="blogSection" id="services">
          <div className="container">
            <h2>Besoin d’un professionnel du nettoyage ?</h2>
            <p>Nos prestations selon vos besoins et les services disponibles dans votre ville.</p>

            <div className="blogServices">
              {SERVICE_SHORTCUTS.map((service) => (
                <Link key={service.href} href={service.href}>
                  {service.label} →
                </Link>
              ))}
            </div>

            <div className="blogCTA">
              <h2>Parlons de votre besoin</h2>
              <p>Particuliers et entreprises, contactez notre équipe.</p>
              <Link className="blogBtn" href="/contact">
                Nous contacter
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
