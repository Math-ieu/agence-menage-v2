export interface BlogServiceLink {
  name: string;
  href: string;
  ctaLabel?: string;
}

export interface ArticlePrimaryCta {
  href: string;
  ctaLabel: string;
  dockLabel: string;
  audience: "part" | "pro";
  bookingService: string;
  heading: string;
  description: string;
  waMessage: string;
}

const EXCLUDED_SERVICE_KEYWORDS = [
  "garde malade",
  "auxiliaire de vie",
  "demenagement",
  "déménagement",
];

/** Normalise les libellés de services (accents + remplacement de l'ancien nom Placement & Gestion). */
export function normalizeBlogServiceLabel(rawName: string, href?: string): string {
  const trimmed = (rawName || "").trim();
  const n = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (n === "placement & gestion" || n === "placement et gestion" || n === "placement") {
    return "Gestion RH";
  }
  if (n === "menage standard") return "Ménage standard";
  if (n === "grand menage") return "Grand ménage";
  if (n === "menage airbnb" || n === "menage air bnb") return "Ménage Airbnb";
  if (n === "menages bureaux" || n === "menage bureaux") return "Ménage de bureaux";
  if (n === "menage fin de chantier") return "Ménage fin de chantier";
  if (n === "nettoyage fin de chantier" && href?.includes("/entreprise/")) {
    return "Ménage fin de chantier (Entreprise)";
  }
  if (n === "menage post-sinistre" || n === "menage post sinistre") return "Ménage post-sinistre";
  if (n === "menage post-sinistre (entreprise)") return "Ménage post-sinistre (Entreprise)";
  if (n === "contrat d'entretien" && href === "/entreprise") return "Solutions entreprises";
  return trimmed;
}

/** Formate une date d'article de blog en français (ex. 10 décembre 2026). */
export function formatBlogDate(dateStr: string | null | undefined): string {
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

/** Résout l'URL publique canonique d'un service Agence Ménage à partir de son libellé ou d'une URL explicite. */
export function resolveServiceHref(name: string, explicitUrl?: string): string {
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
  if (n.includes("entreprise") && n.includes("chantier")) {
    return "/services/entreprise/menage-fin-chantier";
  }
  if (n.includes("chantier")) return "/services/particulier/menage-fin-chantier";
  if (n.includes("sinistre") && (n.includes("entreprise") || n.includes("b2b"))) {
    return "/services/entreprise/menage-post-sinistre";
  }
  if (n.includes("sinistre")) return "/services/particulier/menage-post-sinistre";
  if (n.includes("360") || n.includes("complet")) return "/services/entreprise/gestion-360";
  if (n.includes("rh") || n.includes("placement")) return "/services/entreprise/gestion-rh";
  if (n.includes("bureau")) return "/services/entreprise/menage-bureaux";
  if (n.includes("grand")) return "/services/particulier/grand-menage";
  if (n.includes("standard") || n.includes("domicile") || n.includes("abonnement")) {
    return "/services/particulier/menage-standard";
  }
  return "/contact";
}

/** Extrait, filtre et déduplique les services concernés d'un article de blog. */
export function extractRelatedServices(rawList: unknown): BlogServiceLink[] {
  const seen = new Set<string>();
  const out: BlogServiceLink[] = [];
  const list: unknown[] = Array.isArray(rawList) ? rawList : [];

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

    const cleanRaw = rawName.trim();
    if (!cleanRaw) continue;

    const lower = cleanRaw.toLowerCase();
    if (EXCLUDED_SERVICE_KEYWORDS.some((kw) => lower.includes(kw))) {
      continue;
    }

    const href = resolveServiceHref(cleanRaw, rawUrl);
    const displayName = normalizeBlogServiceLabel(cleanRaw, href);
    const dedupeKey = `${displayName.toLowerCase()}::${href}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const explicitCta =
      typeof item === "object" &&
      item !== null &&
      "ctaLabel" in item &&
      typeof (item as { ctaLabel?: unknown }).ctaLabel === "string"
        ? ((item as { ctaLabel?: string }).ctaLabel || "").trim()
        : undefined;

    out.push({
      name: displayName,
      href,
      ...(explicitCta ? { ctaLabel: explicitCta } : {}),
    });
  }

  return out;
}

/**
 * Détermine la destination et les libellés CTA contextualisés (dock mobile + bloc fin d'article)
 * en fonction du service principal et de la catégorie de l'article.
 */
export function resolveArticlePrimaryCta(post: {
  slug?: string;
  title?: string;
  category_name?: string | null;
  category_details?: { name?: string | null; slug?: string | null } | null;
  related_services?: unknown;
}): ArticlePrimaryCta {
  const services = extractRelatedServices(post.related_services);
  const firstHref = services[0]?.href || "";
  const contextText = [
    post.slug || "",
    post.title || "",
    post.category_name || "",
    post.category_details?.name || "",
    post.category_details?.slug || "",
    services.map((s) => `${s.name} ${s.href}`).join(" "),
  ]
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const isProContext =
    firstHref.startsWith("/services/entreprise/") ||
    firstHref === "/entreprise" ||
    contextText.includes("entreprise") ||
    contextText.includes("professionnel") ||
    contextText.includes("bureau") ||
    contextText.includes("gestion rh") ||
    contextText.includes("gestion-rh") ||
    contextText.includes("gestion 360") ||
    contextText.includes("gestion-360") ||
    contextText.includes("personnel de nettoyage") ||
    contextText.includes("mise-a-disposition");

  if (firstHref.includes("/gestion-rh") || contextText.includes("gestion-rh") || contextText.includes("mise-a-disposition")) {
    return {
      href: "/services/entreprise/gestion-rh",
      ctaLabel: "Découvrir la Gestion RH",
      dockLabel: "Devis RH",
      audience: "pro",
      bookingService: "gestion-rh",
      heading: "Besoin de personnel de nettoyage dédié ?",
      description: "Recrutement, paie, déclarations sociales et remplacement sous 48 h selon contrat.",
      waMessage: "Bonjour Agence Ménage, je souhaite étudier une solution de Gestion RH pour mon entreprise.",
    };
  }

  if (firstHref.includes("/gestion-360") || contextText.includes("gestion-360")) {
    return {
      href: "/services/entreprise/gestion-360",
      ctaLabel: "Découvrir la Gestion 360°",
      dockLabel: "Devis 360°",
      audience: "pro",
      bookingService: "gestion-360",
      heading: "Confiez le pilotage complet de votre propreté",
      description: "Personnel dédié, supervision qualité, produits et matériel réunis dans un seul contrat.",
      waMessage: "Bonjour Agence Ménage, je souhaite un devis pour la Gestion intégrale 360°.",
    };
  }

  if (firstHref.includes("/menage-bureaux") || contextText.includes("bureau") || contextText.includes("locaux professionnels")) {
    return {
      href: "/services/entreprise/menage-bureaux",
      ctaLabel: "Estimer mon ménage de bureaux",
      dockLabel: "Devis bureaux",
      audience: "pro",
      bookingService: "menage-bureaux",
      heading: "Un entretien fiable pour vos bureaux ?",
      description: "Estimez votre tarif HT en ligne (ponctuel ou abonnement) ou demandez un devis personnalisé.",
      waMessage: "Bonjour Agence Ménage, je souhaite un devis pour l'entretien de nos bureaux.",
    };
  }

  if (firstHref.includes("/services/entreprise/menage-fin-chantier") || (isProContext && contextText.includes("chantier"))) {
    return {
      href: "/services/entreprise/menage-fin-chantier",
      ctaLabel: "Demander un devis fin de chantier pro",
      dockLabel: "Devis chantier",
      audience: "pro",
      bookingService: "fin-de-chantier-b2b",
      heading: "Un chantier professionnel à livrer propre ?",
      description: "Remise en état après travaux pour bureaux, commerces, immeubles et sites professionnels.",
      waMessage: "Bonjour Agence Ménage, je souhaite un devis nettoyage fin de chantier pour mon entreprise.",
    };
  }

  if (firstHref.includes("/services/entreprise/menage-post-sinistre") || (isProContext && contextText.includes("sinistre"))) {
    return {
      href: "/services/entreprise/menage-post-sinistre",
      ctaLabel: "Demander une évaluation pro",
      dockLabel: "Évaluation pro",
      audience: "pro",
      bookingService: "post-sinistre-b2b",
      heading: "Remise en état de vos locaux après sinistre ?",
      description: "Notre équipe évalue rapidement la situation et planifie une intervention sécurisée.",
      waMessage: "Bonjour Agence Ménage, nous avons besoin d'un nettoyage post-sinistre pour nos locaux professionnels.",
    };
  }

  if (firstHref.includes("/menage-airbnb") || contextText.includes("airbnb") || contextText.includes("conciergerie")) {
    return {
      href: "/services/menage-airbnb",
      ctaLabel: "Découvrir l’offre Ménage Airbnb",
      dockLabel: "Offre Airbnb",
      audience: "pro",
      bookingService: "menage-airbnb",
      heading: "Vous gérez un ou plusieurs logements Airbnb ?",
      description: "Rotations fiables avec photos de contrôle à Casablanca, Rabat et Marrakech.",
      waMessage: "Bonjour Agence Ménage, je souhaite des informations sur le ménage Airbnb.",
    };
  }

  if (firstHref.includes("/menage-post-sinistre") || contextText.includes("sinistre") || contextText.includes("degat-des-eaux")) {
    return {
      href: "/services/particulier/menage-post-sinistre",
      ctaLabel: "Demander une évaluation post-sinistre",
      dockLabel: "Évaluation",
      audience: "part",
      bookingService: "post-sinistre-b2c",
      heading: "Besoin d’un nettoyage après un dégât des eaux ou sinistre ?",
      description: "Décrivez la situation pour recevoir une évaluation et un devis adapté.",
      waMessage: "Bonjour Agence Ménage, j'ai besoin d'une évaluation pour un nettoyage post-sinistre.",
    };
  }

  if (firstHref.includes("/menage-fin-chantier") || contextText.includes("chantier") || contextText.includes("travaux")) {
    return {
      href: "/services/particulier/menage-fin-chantier",
      ctaLabel: "Demander un devis fin de chantier",
      dockLabel: "Devis chantier",
      audience: "part",
      bookingService: "fin-de-chantier-b2c",
      heading: "Des travaux terminés dans votre logement ?",
      description: "Demandez un devis détaillé pour une remise en état complète après chantier.",
      waMessage: "Bonjour Agence Ménage, je souhaite un devis pour un nettoyage de fin de chantier.",
    };
  }

  if (firstHref.includes("/grand-menage") && !contextText.includes("menage-standard-ou-grand-menage")) {
    return {
      href: "/services/particulier/grand-menage",
      ctaLabel: "Simuler mon Grand Ménage",
      dockLabel: "Grand ménage",
      audience: "part",
      bookingService: "grand-menage",
      heading: "Besoin d’un nettoyage approfondi de votre logement ?",
      description: "Configurez votre équipe et estimez le tarif de votre Grand Ménage en ligne.",
      waMessage: "Bonjour Agence Ménage, je souhaite réserver un Grand Ménage à domicile.",
    };
  }

  if (isProContext) {
    return {
      href: "/entreprise",
      ctaLabel: "Découvrir nos solutions entreprises",
      dockLabel: "Devis pro",
      audience: "pro",
      bookingService: "b2b",
      heading: "Une solution adaptée à vos locaux professionnels ?",
      description: "Ménage de bureaux, Gestion RH, Gestion 360° ou remise en état : échangez avec notre équipe B2B.",
      waMessage: "Bonjour Agence Ménage, je souhaite étudier une prestation de nettoyage pour mon entreprise.",
    };
  }

  if (contextText.includes("abonnement")) {
    return {
      href: "/services/particulier/menage-standard?mode=abonnement",
      ctaLabel: "Simuler mon abonnement ménage",
      dockLabel: "Abonnement",
      audience: "part",
      bookingService: "abonnement-menage",
      heading: "Envie d’un ménage régulier sans contrainte ?",
      description: "Simulez votre abonnement sur mesure et profitez jusqu’à −20 % sur la main-d’œuvre.",
      waMessage: "Bonjour Agence Ménage, je souhaite des informations sur l'abonnement ménage à domicile.",
    };
  }

  return {
    href: "/services/particulier/menage-standard",
    ctaLabel: "Configurer mon ménage à domicile",
    dockLabel: "Réserver",
    audience: "part",
    bookingService: "menage-standard",
    heading: "Besoin d’un ménage à domicile fiable ?",
    description: "Estimez votre tarif en ligne en 2 minutes, en ponctuel ou en abonnement.",
    waMessage: "Bonjour Agence Ménage, je souhaite réserver un ménage à domicile.",
  };
}
