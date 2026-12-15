import {
  ZONES_REFERENTIEL,
  ZoneEntry,
  ZoneLookupResult,
  lookupZone,
} from "@/constants/locations";

export const V6_SUBSCRIPTION_DISCOUNTS = [
  0.10, // 1/sem
  0.15, // 2/sem
  0.15, // 3/sem
  0.20, // 4/sem
  0.20, // 5/sem
  0.25, // 6/sem
  0.25, // 7/sem
] as const;

const MONTH_NAMES_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
] as const;

export type V6ServiceKind = "menage_standard" | "grand_menage" | "menage_bureaux";
export type V6GrandMonths = "recurring" | "current" | "next";

export interface V6MonthBreakdown {
  offset: 0 | 1;
  name: string;
  count: number;
  hasPassages: boolean;
  standardCount: number;
  grandCount: number;
  grandDate: string | null;
  dates: string[];
  laborNet: number;
  optionsTotal: number;
  transportTotal: number | null;
  total: number | null;
  hasCompletePrice: boolean;
  statusLabel: string | null;
}

export interface V6PricingResult {
  service: V6ServiceKind;
  mode: "once" | "subscription";
  taxMode: "HT" | "TTC_A_CONFIRMER";
  hasCompletePrice: boolean;
  priceExcludesTravel: boolean;
  zone: ZoneLookupResult;
  total: number | null;
  laborTotal: number;
  optionsTotal: number;
  transportTotal: number | null;
  discountRate: number;
  primaryMonthOffset?: 0 | 1;
  primaryMonthName?: string;
  months?: [V6MonthBreakdown, V6MonthBreakdown];
  suggestRh360?: boolean;
  weeklyPersonHours?: number;
}

/** Retourne la date civile du jour (AAAA-MM-JJ) dans le fuseau Africa/Casablanca. */
export function getTodayCasablancaISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Retourne le dernier jour du mois suivant (AAAA-MM-JJ) à partir d'une date ISO Africa/Casablanca. */
export function getMaxSubscriptionDateISO(todayISO: string = getTodayCasablancaISO()): string {
  const [y, m] = todayISO.split("-").map(Number);
  const end = new Date(Date.UTC(y, m + 1, 0));
  return end.toISOString().slice(0, 10);
}

/**
 * Formate une date ISO (AAAA-MM-JJ) en français lisible pour le client (C25).
 * Ne jamais utiliser dans les payloads API (qui restent en ISO AAAA-MM-JJ).
 */
export function formatDateFr(
  isoDate?: string | null,
  options: { withWeekday?: boolean } = {}
): string {
  if (!isoDate) return "";
  const match = String(isoDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(isoDate);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (Number.isNaN(date.getTime())) return String(isoDate);
  const formatted = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: options.withWeekday ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return options.withWeekday
    ? formatted.charAt(0).toUpperCase() + formatted.slice(1)
    : formatted;
}

function roundMoney(v: number): number {
  return Math.round(v * 100) / 100;
}

function getMonthDates(
  todayISO: string,
  startISO: string,
  weekdays: number[],
  offset: 0 | 1
): { name: string; dates: string[] } {
  const [ty, tm] = todayISO.split("-").map(Number);
  const first = new Date(Date.UTC(ty, tm - 1 + offset, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const dates: string[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(Date.UTC(year, month, day));
    const iso = d.toISOString().slice(0, 10);
    if (iso >= startISO && weekdays.includes(d.getUTCDay())) {
      dates.push(iso);
    }
  }
  return { name: `${MONTH_NAMES_FR[month]} ${year}`, dates };
}

export interface CalculateV6Input {
  service: V6ServiceKind;
  mode: "once" | "subscription";
  city: string;
  zoneId: string;
  people: number;
  hours: number;
  startDateISO: string;
  frequencyPerWeek?: number;
  weekdays?: number[];
  products?: boolean;
  cloths?: boolean;
  grandEnabled?: boolean;
  grandPeople?: number;
  grandHours?: number;
  grandMonths?: V6GrandMonths;
  todayISO?: string;
  referentiel?: Record<string, ZoneEntry[]>;
}

/**
 * Miroir front-end strict du moteur tarifaire serveur V6 RC3 (`demandes/pricing_engine.py`).
 * Le serveur reste toujours la source de vérité finale au moment de la soumission.
 */
export function calculateV6ClientPricing(input: CalculateV6Input): V6PricingResult {
  const todayISO = input.todayISO || getTodayCasablancaISO();
  const zone = lookupZone(input.city, input.zoneId, input.referentiel || ZONES_REFERENTIEL);
  const fee = zone.fee;
  const hasCompletePrice = fee === 0 || fee === 50;

  if (input.service === "grand_menage") {
    const labor = input.people * input.hours * 70;
    const options = (input.products ? 90 : 0) + (input.cloths ? 40 : 0);
    const travel = hasCompletePrice ? input.people * fee! : null;
    return {
      service: "grand_menage",
      mode: "once",
      taxMode: "TTC_A_CONFIRMER",
      hasCompletePrice,
      priceExcludesTravel: !hasCompletePrice,
      zone,
      laborTotal: roundMoney(labor),
      optionsTotal: options,
      transportTotal: travel,
      total: roundMoney(labor + options + (travel ?? 0)),
      discountRate: 0,
    };
  }

  if (input.service === "menage_bureaux") {
    const baseHT = input.people * input.hours * 60;
    const optPerPassage = input.products ? 90 : 0;

    if (input.mode === "once") {
      const travel = hasCompletePrice ? input.people * fee! : null;
      const weeklyPersonHours = input.people * input.hours;
      return {
        service: "menage_bureaux",
        mode: "once",
        taxMode: "HT",
        hasCompletePrice,
        priceExcludesTravel: !hasCompletePrice,
        zone,
        laborTotal: roundMoney(baseHT),
        optionsTotal: optPerPassage,
        transportTotal: travel,
        total: roundMoney(baseHT + optPerPassage + (travel ?? 0)),
        discountRate: 0,
        suggestRh360: weeklyPersonHours >= 40,
        weeklyPersonHours,
      };
    }

    const freq = Math.min(7, Math.max(1, input.frequencyPerWeek || 1));
    const discountRate = V6_SUBSCRIPTION_DISCOUNTS[freq - 1];
    const weekdays = input.weekdays || [];
    const m0Raw = getMonthDates(todayISO, input.startDateISO, weekdays, 0);
    const m1Raw = getMonthDates(todayISO, input.startDateISO, weekdays, 1);

    const buildMonth = (offset: 0 | 1, raw: { name: string; dates: string[] }): V6MonthBreakdown => {
      const count = raw.dates.length;
      const laborNet = roundMoney(count * baseHT * (1 - discountRate));
      const optionsTotal = count * optPerPassage;
      const transportTotal = hasCompletePrice ? count * input.people * fee! : null;
      return {
        offset,
        name: raw.name,
        count,
        hasPassages: count > 0,
        standardCount: count,
        grandCount: 0,
        grandDate: null,
        dates: raw.dates,
        laborNet,
        optionsTotal,
        transportTotal,
        total: count > 0 ? roundMoney(laborNet + optionsTotal + (transportTotal ?? 0)) : null,
        hasCompletePrice,
        statusLabel: count === 0 ? "Aucun passage" : null,
      };
    };

    const m0 = buildMonth(0, m0Raw);
    const m1 = buildMonth(1, m1Raw);
    const primary = m0.count > 0 ? m0 : m1;
    const weeklyPersonHours = input.people * input.hours * freq;

    return {
      service: "menage_bureaux",
      mode: "subscription",
      taxMode: "HT",
      hasCompletePrice,
      priceExcludesTravel: !hasCompletePrice,
      zone,
      laborTotal: primary.laborNet,
      optionsTotal: primary.optionsTotal,
      transportTotal: primary.transportTotal,
      total: primary.total,
      discountRate,
      primaryMonthOffset: primary.offset,
      primaryMonthName: primary.name,
      months: [m0, m1],
      suggestRh360: weeklyPersonHours >= 40,
      weeklyPersonHours,
    };
  }

  // Ménage Standard (ponctuel & abonnement)
  const baseStd = input.people * input.hours * 60;
  const startupOptions = (input.products ? 90 : 0) + (input.cloths ? 40 : 0);

  if (input.mode === "once") {
    const travel = hasCompletePrice ? input.people * fee! : null;
    return {
      service: "menage_standard",
      mode: "once",
      taxMode: "TTC_A_CONFIRMER",
      hasCompletePrice,
      priceExcludesTravel: !hasCompletePrice,
      zone,
      laborTotal: roundMoney(baseStd),
      optionsTotal: startupOptions,
      transportTotal: travel,
      total: roundMoney(baseStd + startupOptions + (travel ?? 0)),
      discountRate: 0,
    };
  }

  const freq = Math.min(7, Math.max(1, input.frequencyPerWeek || 1));
  const discountRate = V6_SUBSCRIPTION_DISCOUNTS[freq - 1];
  const weekdays = input.weekdays || [];
  const grandEnabled = Boolean(input.grandEnabled);
  const grandMonths: V6GrandMonths = input.grandMonths || "recurring";
  const grandPeople = grandEnabled ? Math.max(2, input.grandPeople || input.people) : 0;
  const grandHours = grandEnabled ? Math.max(4, input.grandHours || input.hours) : 0;
  const grandGrossUnit = grandEnabled ? grandPeople * grandHours * 70 : 0;

  const m0Raw = getMonthDates(todayISO, input.startDateISO, weekdays, 0);
  const m1Raw = getMonthDates(todayISO, input.startDateISO, weekdays, 1);

  const buildStdMonth = (offset: 0 | 1, raw: { name: string; dates: string[] }): V6MonthBreakdown => {
    const count = raw.dates.length;
    const isGrand =
      grandEnabled &&
      count > 0 &&
      (grandMonths === "recurring" ||
        (offset === 0 && grandMonths === "current") ||
        (offset === 1 && grandMonths === "next"));
    const grandCount = isGrand ? 1 : 0;
    const standardCount = count - grandCount;
    const grandDate = isGrand ? raw.dates[raw.dates.length - 1] : null;
    const standNet = standardCount * baseStd * (1 - discountRate);
    const grandNet = grandCount ? grandGrossUnit * (1 - discountRate) : 0;
    const laborNet = roundMoney(standNet + grandNet);
    const transportTotal = hasCompletePrice
      ? (standardCount * input.people + grandCount * grandPeople) * fee!
      : null;
    const isFirstActive = count > 0 && (offset === 0 || m0Raw.dates.length === 0);
    const optionsTotal = isFirstActive ? startupOptions : 0;

    return {
      offset,
      name: raw.name,
      count,
      hasPassages: count > 0,
      standardCount,
      grandCount,
      grandDate,
      dates: raw.dates,
      laborNet,
      optionsTotal,
      transportTotal,
      total: count > 0 ? roundMoney(laborNet + optionsTotal + (transportTotal ?? 0)) : null,
      hasCompletePrice,
      statusLabel: count === 0 ? "Aucun passage" : null,
    };
  };

  const m0 = buildStdMonth(0, m0Raw);
  const m1 = buildStdMonth(1, m1Raw);
  const primary = m0.count > 0 ? m0 : m1;

  return {
    service: "menage_standard",
    mode: "subscription",
    taxMode: "TTC_A_CONFIRMER",
    hasCompletePrice,
    priceExcludesTravel: !hasCompletePrice,
    zone,
    laborTotal: primary.laborNet,
    optionsTotal: primary.optionsTotal,
    transportTotal: primary.transportTotal,
    total: primary.total,
    discountRate,
    primaryMonthOffset: primary.offset,
    primaryMonthName: primary.name,
    months: [m0, m1],
  };
}
