export interface TeamMember {
  order: number;
  name: string;
  role: string;
  slug: string;
}

/**
 * Équipe Agence Ménage — 11 portraits validés (T08 / A12).
 * Règle validée : prénom uniquement et intitulé exact du poste.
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
    name: "Diane",
    role: "Responsable communication & stratégie digitale",
    slug: "diane",
  },
  {
    order: 4,
    name: "Imane",
    role: "Responsable qualité",
    slug: "imane",
  },
  {
    order: 5,
    name: "Parfaite",
    role: "Chargée de recrutement",
    slug: "parfaite",
  },
  {
    order: 6,
    name: "Meriem",
    role: "Chargée de recrutement",
    slug: "meriem",
  },
  {
    order: 7,
    name: "Saida",
    role: "Chargée de compte",
    slug: "saida",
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
