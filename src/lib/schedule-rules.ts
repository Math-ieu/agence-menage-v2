"use client";

import { useEffect, useState } from "react";
import { formatDateFr, getMaxSubscriptionDateISO } from "@/lib/v6-pricing";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export const MORNING_CUTOFF_HOUR = 20;
export const MORNING_END_HOUR = 13;
export const AFTERNOON_FLEX_END_HOUR = 18;
export const EVENING_FLEX_END_HOUR = 22;

export const MSG_MORNING_TOMORROW_CLOSED =
  "Les réservations pour demain matin sont closes à partir de 20 h. Choisissez un autre créneau.";

export const MSG_MORNING_TODAY_CLOSED =
  "Les réservations pour ce matin sont closes depuis 20 h la veille. Choisissez l'après-midi ou une date ultérieure.";

export const MSG_SLOT_PAST =
  "Ce créneau horaire est déjà passé. Veuillez choisir un horaire ultérieur ou une autre date.";

export interface CasablancaClock {
  nowMs: number;
  todayISO: string;
  tomorrowISO: string;
  dayAfterTomorrowISO: string;
  hour: number;
  minute: number;
  minutesOfDay: number;
  isServerSynced: boolean;
}

export interface SlotSuggestion {
  label: string;
  dateISO: string;
  slotMode?: "flex" | "fixed";
  /** Valeur proposée pour le champ créneau flexible (adaptée au formulaire appelant). */
  flexKind?: "morning" | "afternoon" | "evening";
  fixedTime?: string;
}

export interface SlotValidationResult {
  valid: boolean;
  reason?: "past_date" | "past_time" | "morning_today_closed" | "morning_tomorrow_closed";
  field?: "date" | "slot" | "time";
  message?: string;
  effectiveDateISO: string;
  suggestion?: SlotSuggestion;
}

// État partagé de synchronisation de l'horloge serveur Africa/Casablanca
let cachedServerOffsetMs = 0;
let hasServerSync = false;
let lastSyncAttemptMs = 0;
let inFlightSync: Promise<void> | null = null;
const clockListeners = new Set<() => void>();

function notifyClockListeners() {
  clockListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  });
}

export function addDaysISO(isoDate: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return isoDate;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return d.toISOString().slice(0, 10);
}

function extractCasablancaParts(nowMs: number): {
  dateISO: string;
  hour: number;
  minute: number;
} {
  const dt = new Date(nowMs);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dt);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  let hour = Number(get("hour"));
  if (hour === 24) hour = 0;
  const minute = Number(get("minute"));

  return {
    dateISO: `${year}-${month}-${day}`,
    hour: Number.isFinite(hour) ? hour : 0,
    minute: Number.isFinite(minute) ? minute : 0,
  };
}

/** Retourne l'instant courant dans le fuseau Africa/Casablanca, recalé sur l'horloge serveur. */
export function getCasablancaClockNow(overrideNowMs?: number): CasablancaClock {
  const nowMs = overrideNowMs ?? Date.now() + cachedServerOffsetMs;
  const { dateISO, hour, minute } = extractCasablancaParts(nowMs);
  return {
    nowMs,
    todayISO: dateISO,
    tomorrowISO: addDaysISO(dateISO, 1),
    dayAfterTomorrowISO: addDaysISO(dateISO, 2),
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
    isServerSynced: hasServerSync,
  };
}

/** Synchronise l'offset d'horloge avec `GET /api/public/server-time/` (no-store). */
export async function syncServerCasablancaClock(force = false): Promise<CasablancaClock> {
  const now = Date.now();
  if (!force && hasServerSync && now - lastSyncAttemptMs < 60_000) {
    return getCasablancaClockNow();
  }
  if (!inFlightSync) {
    lastSyncAttemptMs = now;
    inFlightSync = (async () => {
      try {
        const t0 = Date.now();
        const res = await fetch(`${API_URL}/api/public/server-time/`, {
          method: "GET",
          cache: "no-store",
        });
        const t1 = Date.now();
        if (!res.ok) return;
        const data = await res.json();
        const serverEpoch = Number(data?.server_epoch_ms);
        if (Number.isFinite(serverEpoch) && serverEpoch > 0) {
          const midpoint = Math.round((t0 + t1) / 2);
          cachedServerOffsetMs = serverEpoch - midpoint;
          hasServerSync = true;
          notifyClockListeners();
        }
      } catch {
        // Fallback gracieux sur l'horloge locale formatée Africa/Casablanca ; le serveur reste souverain au POST.
      } finally {
        inFlightSync = null;
      }
    })();
  }
  await inFlightSync;
  return getCasablancaClockNow();
}

/**
 * Hook React synchronisé sur l'horloge serveur Africa/Casablanca.
 * Se met à jour au montage, au retour d'onglet (`focus` / `visibilitychange`), et toutes les 15 secondes
 * afin qu'un formulaire laissé ouvert bascule en direct à 20 h 00, à minuit ou après passage d'un créneau.
 */
export function useCasablancaClock(): CasablancaClock {
  const [clock, setClock] = useState<CasablancaClock>(() => getCasablancaClockNow());

  useEffect(() => {
    const refresh = () => setClock(getCasablancaClockNow());
    clockListeners.add(refresh);

    void syncServerCasablancaClock(false);

    const intervalId = window.setInterval(() => {
      refresh();
      if (Date.now() - lastSyncAttemptMs > 5 * 60_000) {
        void syncServerCasablancaClock(true);
      }
    }, 15_000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "hidden") return;
      refresh();
      void syncServerCasablancaClock(true);
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      clockListeners.delete(refresh);
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, []);

  return clock;
}

/**
 * Pour un abonnement, calcule la première date d'intervention réelle >= startISO
 * correspondant aux jours sélectionnés (0=Dim..6=Sam), bornée à la fin du mois suivant.
 */
export function findFirstSubscriptionOccurrenceISO(
  startISO: string,
  weekdays: number[],
  todayISO: string
): string | null {
  if (!startISO || !/^\d{4}-\d{2}-\d{2}$/.test(startISO) || weekdays.length === 0) {
    return null;
  }
  const maxISO = getMaxSubscriptionDateISO(todayISO);
  let cursor = startISO;
  for (let i = 0; i < 65; i++) {
    if (cursor > maxISO) return null;
    const [y, m, d] = cursor.split("-").map(Number);
    const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (weekdays.includes(jsDay)) return cursor;
    cursor = addDaysISO(cursor, 1);
  }
  return null;
}

export function parseHHMM(raw?: string | null): { hour: number; minute: number } | null {
  if (!raw) return null;
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(raw.trim());
  if (!m) return null;
  return { hour: Number(m[1]), minute: Number(m[2]) };
}

export function isFixedHourAvailable(
  hourStr: string,
  effectiveDateISO: string,
  clock: CasablancaClock
): { available: boolean; reason?: "past_date" | "past_time" | "morning_today_closed" | "morning_tomorrow_closed"; badge?: string } {
  if (!effectiveDateISO) return { available: true };
  if (effectiveDateISO < clock.todayISO) {
    return { available: false, reason: "past_date", badge: "date passée" };
  }
  const parsed = parseHHMM(hourStr);
  if (!parsed) return { available: false, reason: "past_time", badge: "invalide" };

  const slotMinutes = parsed.hour * 60 + parsed.minute;
  const isMorning = parsed.hour < MORNING_END_HOUR;

  if (effectiveDateISO === clock.todayISO) {
    if (slotMinutes <= clock.minutesOfDay) {
      return { available: false, reason: "past_time", badge: "passé" };
    }
    if (isMorning) {
      return { available: false, reason: "morning_today_closed", badge: "clos dès 20 h la veille" };
    }
    return { available: true };
  }

  if (effectiveDateISO === clock.tomorrowISO) {
    if (isMorning && clock.hour >= MORNING_CUTOFF_HOUR) {
      return { available: false, reason: "morning_tomorrow_closed", badge: "clos dès 20 h" };
    }
    return { available: true };
  }

  return { available: true };
}

export function isFlexibleSlotAvailable(
  kind: "morning" | "afternoon" | "evening",
  effectiveDateISO: string,
  clock: CasablancaClock
): { available: boolean; reason?: "past_date" | "past_time" | "morning_today_closed" | "morning_tomorrow_closed"; badge?: string } {
  if (!effectiveDateISO) return { available: true };
  if (effectiveDateISO < clock.todayISO) {
    return { available: false, reason: "past_date", badge: "date passée" };
  }

  if (kind === "morning") {
    if (effectiveDateISO === clock.todayISO) {
      return { available: false, reason: "morning_today_closed", badge: "clos dès 20 h la veille" };
    }
    if (effectiveDateISO === clock.tomorrowISO && clock.hour >= MORNING_CUTOFF_HOUR) {
      return { available: false, reason: "morning_tomorrow_closed", badge: "clos dès 20 h" };
    }
    return { available: true };
  }

  if (kind === "afternoon") {
    if (effectiveDateISO === clock.todayISO && clock.hour >= AFTERNOON_FLEX_END_HOUR) {
      return { available: false, reason: "past_time", badge: "passé" };
    }
    return { available: true };
  }

  // evening ("Après fermeture" Bureaux)
  if (effectiveDateISO === clock.todayISO && clock.hour >= EVENING_FLEX_END_HOUR) {
    return { available: false, reason: "past_time", badge: "passé" };
  }
  return { available: true };
}

/** Retourne l'attribut HTML `min` (HH:MM) conseillé pour un <input type="time">. */
export function getMinTimeForDate(effectiveDateISO: string, clock: CasablancaClock): string | undefined {
  if (!effectiveDateISO) return undefined;
  if (effectiveDateISO === clock.todayISO) {
    const nextMin = Math.max(MORNING_END_HOUR * 60, clock.minutesOfDay + 1);
    if (nextMin >= 24 * 60) return "23:59";
    const hh = String(Math.floor(nextMin / 60)).padStart(2, "0");
    const mm = String(nextMin % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  }
  if (effectiveDateISO === clock.tomorrowISO && clock.hour >= MORNING_CUTOFF_HOUR) {
    return `${String(MORNING_END_HOUR).padStart(2, "0")}:00`;
  }
  return undefined;
}

export function classifyBureauxPeriod(period: string): "morning" | "evening" | "fixed" {
  if (period === "Heure précise") return "fixed";
  if (period === "Après fermeture") return "evening";
  // "Flexible", "Avant ouverture", "Pendant les heures de travail" autorisent implicitement un début le matin
  return "morning";
}

export interface EvaluatePublicSlotInput {
  startDateISO: string;
  isSubscription?: boolean;
  weekdays?: number[];
  isFixedTime: boolean;
  fixedTime?: string;
  flexKind?: "morning" | "afternoon" | "evening";
  clock: CasablancaClock;
  /** Optionnel : format de suggestion pour le formulaire Bureaux (utilise 'evening' au lieu d'après-midi flexible). */
  isBureaux?: boolean;
}

/**
 * Évalue la validité complète d'une date + créneau selon RES-01 & RES-02 (Africa/Casablanca).
 * Ne décale JAMAIS automatiquement la sélection de l'utilisateur : renvoie au besoin une `suggestion` explicite.
 */
export function evaluatePublicSlot(input: EvaluatePublicSlotInput): SlotValidationResult {
  const { startDateISO, isSubscription, weekdays, isFixedTime, fixedTime, flexKind, clock, isBureaux } = input;

  if (!startDateISO) {
    return {
      valid: false,
      reason: "past_date",
      field: "date",
      message: "Veuillez choisir une date d'intervention.",
      effectiveDateISO: clock.todayISO,
    };
  }

  if (startDateISO < clock.todayISO) {
    return {
      valid: false,
      reason: "past_date",
      field: "date",
      message: "Veuillez choisir une date à partir d'aujourd'hui.",
      effectiveDateISO: startDateISO,
      suggestion: buildNextValidSuggestion(clock, isBureaux),
    };
  }

  let effectiveDateISO = startDateISO;
  if (isSubscription && weekdays && weekdays.length > 0) {
    const firstOcc = findFirstSubscriptionOccurrenceISO(startDateISO, weekdays, clock.todayISO);
    if (firstOcc) {
      effectiveDateISO = firstOcc;
    }
  }

  if (isFixedTime) {
    const parsed = parseHHMM(fixedTime);
    if (!parsed) {
      return {
        valid: false,
        reason: "past_time",
        field: "time",
        message: "Veuillez sélectionner une heure de début précise.",
        effectiveDateISO,
      };
    }
    const check = isFixedHourAvailable(fixedTime || "", effectiveDateISO, clock);
    if (!check.available) {
      const msg =
        check.reason === "morning_tomorrow_closed"
          ? MSG_MORNING_TOMORROW_CLOSED
          : check.reason === "morning_today_closed"
          ? MSG_MORNING_TODAY_CLOSED
          : MSG_SLOT_PAST;
      return {
        valid: false,
        reason: check.reason,
        field: "time",
        message: msg,
        effectiveDateISO,
        suggestion: buildSuggestionForBlockedSlot(effectiveDateISO, clock, isBureaux, true),
      };
    }
    return { valid: true, effectiveDateISO };
  }

  const kind = flexKind || "morning";
  const check = isFlexibleSlotAvailable(kind, effectiveDateISO, clock);
  if (!check.available) {
    const msg =
      check.reason === "morning_tomorrow_closed"
        ? MSG_MORNING_TOMORROW_CLOSED
        : check.reason === "morning_today_closed"
        ? MSG_MORNING_TODAY_CLOSED
        : MSG_SLOT_PAST;
    return {
      valid: false,
      reason: check.reason,
      field: "slot",
      message: msg,
      effectiveDateISO,
      suggestion: buildSuggestionForBlockedSlot(effectiveDateISO, clock, isBureaux, false),
    };
  }

  return { valid: true, effectiveDateISO };
}

function buildNextValidSuggestion(clock: CasablancaClock, isBureaux?: boolean): SlotSuggestion {
  if (!isBureaux && clock.hour < AFTERNOON_FLEX_END_HOUR) {
    return {
      label: "Choisir aujourd'hui après-midi",
      dateISO: clock.todayISO,
      slotMode: "flex",
      flexKind: "afternoon",
    };
  }
  if (clock.hour < MORNING_CUTOFF_HOUR) {
    return {
      label: `Choisir demain (${formatDateFr(clock.tomorrowISO)})`,
      dateISO: clock.tomorrowISO,
      slotMode: "flex",
      flexKind: "morning",
    };
  }
  if (isBureaux) {
    return {
      label: `Choisir demain après fermeture (${formatDateFr(clock.tomorrowISO)})`,
      dateISO: clock.tomorrowISO,
      slotMode: "flex",
      flexKind: "evening",
    };
  }
  return {
    label: `Choisir demain après-midi (${formatDateFr(clock.tomorrowISO)})`,
    dateISO: clock.tomorrowISO,
    slotMode: "flex",
    flexKind: "afternoon",
  };
}

function buildSuggestionForBlockedSlot(
  effectiveDateISO: string,
  clock: CasablancaClock,
  isBureaux: boolean | undefined,
  wasFixed: boolean
): SlotSuggestion {
  // Si bloqué sur demain matin après 20h -> proposer demain après-midi (ou demain 13:00 / après fermeture)
  if (effectiveDateISO === clock.tomorrowISO && clock.hour >= MORNING_CUTOFF_HOUR) {
    if (wasFixed) {
      return {
        label: `Choisir demain à 13:00 (${formatDateFr(clock.tomorrowISO)})`,
        dateISO: clock.tomorrowISO,
        slotMode: "fixed",
        fixedTime: "13:00",
      };
    }
    if (isBureaux) {
      return {
        label: `Choisir demain — Après fermeture (${formatDateFr(clock.tomorrowISO)})`,
        dateISO: clock.tomorrowISO,
        slotMode: "flex",
        flexKind: "evening",
      };
    }
    return {
      label: `Choisir demain après-midi (${formatDateFr(clock.tomorrowISO)})`,
      dateISO: clock.tomorrowISO,
      slotMode: "flex",
      flexKind: "afternoon",
    };
  }

  // Si bloqué aujourd'hui et que l'après-midi d'aujourd'hui est encore ouvert
  if (effectiveDateISO === clock.todayISO && !isBureaux && clock.hour < AFTERNOON_FLEX_END_HOUR) {
    if (wasFixed && clock.minutesOfDay < 14 * 60) {
      const nextH = clock.minutesOfDay < 13 * 60 ? "13:00" : "14:00";
      return {
        label: `Choisir aujourd'hui à ${nextH}`,
        dateISO: clock.todayISO,
        slotMode: "fixed",
        fixedTime: nextH,
      };
    }
    return {
      label: "Choisir aujourd'hui après-midi",
      dateISO: clock.todayISO,
      slotMode: "flex",
      flexKind: "afternoon",
    };
  }

  // Sinon, si avant 20h -> proposer demain matin ; si >= 20h -> proposer demain après-midi ou J+2 matin
  if (clock.hour < MORNING_CUTOFF_HOUR) {
    return wasFixed
      ? {
          label: `Choisir demain à 09:00 (${formatDateFr(clock.tomorrowISO)})`,
          dateISO: clock.tomorrowISO,
          slotMode: "fixed",
          fixedTime: "09:00",
        }
      : {
          label: `Choisir demain matin (${formatDateFr(clock.tomorrowISO)})`,
          dateISO: clock.tomorrowISO,
          slotMode: "flex",
          flexKind: "morning",
        };
  }

  return wasFixed
    ? {
        label: `Choisir le ${formatDateFr(clock.dayAfterTomorrowISO)} à 09:00`,
        dateISO: clock.dayAfterTomorrowISO,
        slotMode: "fixed",
        fixedTime: "09:00",
      }
    : {
        label: `Choisir le ${formatDateFr(clock.dayAfterTomorrowISO)}`,
        dateISO: clock.dayAfterTomorrowISO,
        slotMode: "flex",
        flexKind: "morning",
      };
}
