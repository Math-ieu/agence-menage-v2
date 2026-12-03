import rawZonesReferentiel from "./referentiel-zones-valide.json";

export type OperationalCity = "Casablanca" | "Rabat" | "Marrakech";

export interface ZoneEntry {
  id: string;
  label: string;
  fee: 0 | 50 | null;
}

export type ZonesReferentiel = Record<OperationalCity, ZoneEntry[]>;

export const OPERATIONAL_CITIES: OperationalCity[] = [
  "Casablanca",
  "Rabat",
  "Marrakech",
];

export const ZONE_VERIFICATION_MESSAGE =
  "Pour cette zone, notre équipe vérifiera la disponibilité et vous communiquera les frais de déplacement avant toute confirmation.";

export const ZONES_REFERENTIEL: ZonesReferentiel =
  rawZonesReferentiel as ZonesReferentiel;

export function normalizeLocationText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .trim();
}

export function getZonesForCity(
  city: string,
  referentiel: Record<string, ZoneEntry[]> = ZONES_REFERENTIEL
): ZoneEntry[] {
  const normCity = normalizeLocationText(city);
  const key = Object.keys(referentiel).find(
    (k) => normalizeLocationText(k) === normCity
  );
  return key ? referentiel[key] || [] : [];
}

export function searchZones(
  city: string,
  query: string,
  preserveId = "",
  referentiel: Record<string, ZoneEntry[]> = ZONES_REFERENTIEL
): ZoneEntry[] {
  const list = getZonesForCity(city, referentiel);
  const q = normalizeLocationText(query);
  if (!q) return list;
  return list.filter(
    (z) =>
      z.id === preserveId ||
      normalizeLocationText(z.label).includes(q) ||
      normalizeLocationText(z.id).includes(q)
  );
}

export interface ZoneLookupResult {
  city: string;
  id: string;
  label: string;
  fee: 0 | 50 | null;
  known: boolean;
  requiresReview: boolean;
  notice: string;
}

/**
 * Résout une zone depuis le référentiel validé des 194 quartiers.
 * Ne retourne JAMAIS 0 implicite pour une zone inconnue, "other" ou à fee=null.
 */
export function lookupZone(
  city: string,
  zoneIdOrLabel: string,
  referentiel: Record<string, ZoneEntry[]> = ZONES_REFERENTIEL
): ZoneLookupResult {
  const raw = (zoneIdOrLabel || "").trim();
  const norm = normalizeLocationText(raw);

  if (!raw || norm === "other" || norm === "autre" || norm === "autres") {
    return {
      city,
      id: norm === "other" || norm === "autre" || norm === "autres" ? "other" : raw,
      label: raw,
      fee: null,
      known: false,
      requiresReview: true,
      notice: ZONE_VERIFICATION_MESSAGE,
    };
  }

  const list = getZonesForCity(city, referentiel);
  const match = list.find(
    (z) =>
      z.id === raw ||
      normalizeLocationText(z.id) === norm ||
      normalizeLocationText(z.label) === norm
  );

  if (!match) {
    return {
      city,
      id: raw,
      label: raw,
      fee: null,
      known: false,
      requiresReview: true,
      notice: ZONE_VERIFICATION_MESSAGE,
    };
  }

  const fee = match.fee === 0 || match.fee === 50 ? match.fee : null;
  const requiresReview = fee === null;
  return {
    city,
    id: match.id,
    label: match.label,
    fee,
    known: true,
    requiresReview,
    notice: requiresReview ? ZONE_VERIFICATION_MESSAGE : "",
  };
}

// ---------------------------------------------------------------------------
// Exports historiques conservés pour compatibilité avec les pages existantes
// avant leur migration V6 RC3 (Étapes 4 & 5)
// ---------------------------------------------------------------------------
export const DEFAULT_CITY = "Casablanca";

export const CASABLANCA_NEIGHBORHOODS: string[] = ZONES_REFERENTIEL.Casablanca.map(
  (z) => z.label
);

export const RABAT_NEIGHBORHOODS: string[] = ZONES_REFERENTIEL.Rabat.map(
  (z) => z.label
);

export const MARRAKECH_NEIGHBORHOODS: string[] = ZONES_REFERENTIEL.Marrakech.map(
  (z) => z.label
);

export const CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Salé",
  "Temara",
  "Ain Aouda",
  "El Harhoura",
  "Bouskoura",
  "Dar Bouazza",
  "Mansouria",
  "Almaz",
  "Sidi Rahal",
  "Benslimane",
  "Mohammédia",
  "Ville Verte",
];

export const SURCHARGE_CITIES = [
  "Marrakech",
  "Bouskoura",
  "Dar Bouazza",
  "Mansouria",
  "Sidi Rahal",
  "Benslimane",
  "Mohammédia",
  "Ville Verte",
];

export const NEIGHBORHOODS_BY_CITY: Record<string, string[]> = {
  Casablanca: CASABLANCA_NEIGHBORHOODS,
  Rabat: RABAT_NEIGHBORHOODS,
  Marrakech: MARRAKECH_NEIGHBORHOODS,
  Salé: ["Tabriquet", "Sala Al Jadida", "Bettana", "Hay Karima", "Hay Salam", "Centre-ville"],
  Temara: ["Wifaq", "Massira", "Oulad Mtaa", "Harhoura", "Centre-ville"],
  "Ain Aouda": ["Centre", "Quartier Administratif"],
  "El Harhoura": ["Plage", "Centre-ville", "Résidences Côtières"],
  Bouskoura: ["Ville Verte", "Victoria", "CGI", "Golf", "Centre-ville", "Quartier Industriel"],
  "Dar Bouazza": ["Tamaris", "Oued Merzeg", "Jack Beach", "Centre-ville", "Dar Bouazza Plage"],
  Mansouria: ["Centre", "Plage", "Résidences Côtières"],
  Almaz: ["Almaz", "Centre"],
  "Sidi Rahal": ["Sidi Rahal Chatai", "Centre", "Plage"],
  Benslimane: ["Centre-ville", "Quartier Administratif", "Quartier Industriel", "Oasis"],
  Mohammédia: ["Parc", "Alia", "Rachidia", "Mannesmann", "Plage", "Centre-ville", "Yasmina", "Wafaa"],
  "Ville Verte": ["Ville Verte (Bouskoura)", "Centre"],
};
