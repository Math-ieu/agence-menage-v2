export interface TeamMember {
  order: number;
  name: string;
  role: string;
  slug: string;
}

/**
 * Équipe Agence Ménage — 11 portraits validés (T08 / A12).
 * Règle validée : prénom uniquement et intitulé exact du poste.
 * Ordre d'affichage (1, 2, 7, 3, 4, 5, 6, 8, 9, 10, 11 selon tableau validé) :
 * Mehdi, Kaoutar, Saida, Diane, Imane, Parfaite, Meriem, Sakina, Sabah, Loubna, Fatima Zahra.
 */
export const TEAM_MEMBERS: readonly TeamMember[] = [
  {
    order: 1,
    name: "Mehdi",
    role: "Founder",
    slug: "mehdi",
  },
  {
    order: 2,
    name: "Kaoutar",
    role: "Senior Sales Advisor",
    slug: "kaoutar",
  },
  {
    order: 3,
    name: "Saida",
    role: "Chargée de compte",
    slug: "saida",
  },
  {
    order: 4,
    name: "Diane",
    role: "Responsable communication & stratégie digitale",
    slug: "diane",
  },
  {
    order: 5,
    name: "Imane",
    role: "Responsable qualité",
    slug: "imane",
  },
  {
    order: 6,
    name: "Parfaite",
    role: "Chargée de recrutement",
    slug: "parfaite",
  },
  {
    order: 7,
    name: "Meriem",
    role: "Chargée de recrutement",
    slug: "meriem",
  },
  {
    order: 8,
    name: "Sakina",
    role: "Operations Coordinator – Marrakech",
    slug: "sakina",
  },
  {
    order: 9,
    name: "Sabah",
    role: "Operations Coordinator – Casablanca",
    slug: "sabah",
  },
  {
    order: 10,
    name: "Loubna",
    role: "Operations Coordinator – Rabat",
    slug: "loubna",
  },
  {
    order: 11,
    name: "Fatima Zahra",
    role: "Operations Coordinator – Casablanca",
    slug: "fatima-zahra",
  },
] as const;
