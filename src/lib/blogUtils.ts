export interface BlogServiceLink {
  name: string;
  href: string;
}

const EXCLUDED_SERVICE_KEYWORDS = [
  "garde malade",
  "auxiliaire de vie",
  "demenagement",
  "déménagement",
];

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

    const cleanName = rawName.trim();
    if (!cleanName) continue;

    const lower = cleanName.toLowerCase();
    if (EXCLUDED_SERVICE_KEYWORDS.some((kw) => lower.includes(kw))) {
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
}
