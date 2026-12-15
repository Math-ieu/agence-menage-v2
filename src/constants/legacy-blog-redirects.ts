/**
 * Table de migration SEO des 7 anciennes URL de blog historiques (C06 / A03 Option B / Annexe A).
 *
 * Comportement (A03 Option B) :
 * - Si l'article historique existe et est publié dans le CMS Django (`agencemenage-api`),
 *   son URL historique est préservée et renvoyée en HTTP 200.
 * - Sinon, une redirection permanente HTTP 301 individualisée renvoie vers le contenu équivalent
 *   (jamais vers la page d'accueil `/`).
 */
export interface LegacyBlogRedirectEntry {
  ref: string;
  slug: string;
  fallbackDestination: string;
  rationale: string;
}

export const LEGACY_BLOG_REDIRECTS: readonly LegacyBlogRedirectEntry[] = [
  {
    ref: "SEO-26",
    slug: "que-faire-si-un-degat-des-eaux-survient-apres-des-travaux-de-plomberie",
    fallbackDestination: "/services/particulier/menage-post-sinistre",
    rationale: "Équivalent direct dégât des eaux / nettoyage post-sinistre particuliers",
  },
  {
    ref: "SEO-27",
    slug: "nettoyage-fin-chantier-entreprise",
    fallbackDestination: "/services/entreprise/menage-fin-chantier",
    rationale: "Équivalent direct nettoyage fin de chantier entreprises",
  },
  {
    ref: "SEO-28",
    slug: "hygiene-locaux-professionnels-normes",
    fallbackDestination: "/services/entreprise/menage-bureaux",
    rationale: "Équivalent direct hygiène et entretien de locaux professionnels / bureaux",
  },
  {
    ref: "SEO-29",
    slug: "mise-a-disposition-personnel-nettoyage",
    fallbackDestination: "/services/entreprise/gestion-rh",
    rationale: "Équivalent direct mise à disposition de personnel / Gestion RH",
  },
  {
    ref: "SEO-30",
    slug: "externaliser-nettoyage-bureaux",
    fallbackDestination: "/services/entreprise/menage-bureaux",
    rationale: "Équivalent direct externalisation de l'entretien de bureaux",
  },
  {
    ref: "SEO-31",
    slug: "organiser-menage-famille-nombreuse",
    fallbackDestination: "/services/particulier/menage-standard",
    rationale: "Équivalent direct ménage à domicile et abonnement particuliers",
  },
  {
    ref: "SEO-32",
    slug: "menage-ecologique-maison",
    fallbackDestination: "/services/particulier/menage-standard",
    rationale: "Équivalent direct ménage à domicile particuliers",
  },
] as const;

export const LEGACY_BLOG_REDIRECT_MAP: Record<string, string> = Object.fromEntries(
  LEGACY_BLOG_REDIRECTS.map((entry) => [entry.slug, entry.fallbackDestination])
);
