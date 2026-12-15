"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { SiteConfig, DEFAULT_SITE_CONFIG, OFFICIAL_CASA_ADDRESS } from "@/lib/site-config";

function sanitizeSiteConfig(raw: Partial<SiteConfig> | undefined): SiteConfig {
  const merged: SiteConfig = { ...DEFAULT_SITE_CONFIG, ...(raw || {}) };
  // C08 : corriger toute valeur obsolète +212522200177 issue d'une ancienne base
  if (!merged.phone_fixe_intl || merged.phone_fixe_intl.replace(/\s+/g, "").includes("522200177")) {
    merged.phone_fixe_intl = "+212522200239";
  }
  // C21 (A01) : harmoniser l'adresse officielle de Casablanca
  const casaLower = (merged.bureau_casa_address || "").toLowerCase();
  if (!casaLower || casaLower.includes("anafe a") || casaLower.includes("etage 7") || casaLower.includes("num 78")) {
    merged.bureau_casa_address = OFFICIAL_CASA_ADDRESS;
  }
  return merged;
}

interface SiteConfigContextValue {
  config: SiteConfig;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: DEFAULT_SITE_CONFIG,
  refreshConfig: async () => {},
});

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export function SiteConfigProvider({
  children,
  initialConfig,
}: {
  children: React.ReactNode;
  initialConfig?: SiteConfig;
}) {
  const [config, setConfig] = useState<SiteConfig>(sanitizeSiteConfig(initialConfig));

  const fetchFreshConfig = async () => {
    const endpoints = [
      `${API_URL}/api/public/site-config/`,
      `${API_URL}/api/site/public/config/`
    ];

    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setConfig((prev) => sanitizeSiteConfig({ ...prev, ...data }));
          return;
        }
      } catch {
        // Continuer vers l'URL suivante si échec
      }
    }
  };

  useEffect(() => {
    fetchFreshConfig();
  }, []);

  return (
    <SiteConfigContext.Provider value={{ config, refreshConfig: fetchFreshConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
