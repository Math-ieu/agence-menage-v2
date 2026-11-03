"use client";

import { useState, useEffect } from "react";
import { getJoursFeries, type Holiday } from "@/lib/api";

const cachedHolidays: Record<number, { data: Holiday[]; timestamp: number }> = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache

export function useJoursFeries(annee?: number) {
  const targetYear = annee || new Date().getFullYear();
  const [holidays, setHolidays] = useState<Holiday[]>(() => {
    const cached = cachedHolidays[targetYear];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    const cached = cachedHolidays[targetYear];
    return !(cached && Date.now() - cached.timestamp < CACHE_TTL);
  });

  useEffect(() => {
    let isMounted = true;
    const cached = cachedHolidays[targetYear];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setHolidays(cached.data);
      setLoading(false);
      return;
    }

    setLoading(true);
    getJoursFeries(targetYear)
      .then((data) => {
        if (!isMounted) return;
        cachedHolidays[targetYear] = { data, timestamp: Date.now() };
        setHolidays(data);
      })
      .catch((err) => {
        console.error("Erreur chargement jours fériés:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [targetYear]);

  return { data: holidays, isLoading: loading };
}

export default useJoursFeries;
