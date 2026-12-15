"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  getConsentPreferences,
} from "@/lib/consent";
import { captureCurrentAttribution, purgeAttributionStorage } from "@/lib/attribution";
import { trackPageView } from "@/lib/analytics";

/**
 * Suit la provenance marketing et les vues SPA réelles (page_view / service_view)
 * sans déclencher sur préchargement ni doubler en StrictMode, et purge sur refus/retrait.
 */
export default function AttributionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const routeKey = `${pathname || "/"}${searchKey ? `?${searchKey}` : ""}`;
  const lastTrackedRouteRef = useRef<string | null>(null);

  useEffect(() => {
    const prefs = getConsentPreferences();
    if (prefs && !prefs.advertising) {
      purgeAttributionStorage();
    } else if (prefs?.advertising) {
      captureCurrentAttribution();
    }

    if (prefs && (prefs.analytics || prefs.advertising) && lastTrackedRouteRef.current !== routeKey) {
      lastTrackedRouteRef.current = routeKey;
      trackPageView(pathname || "/", searchParams);
    }
  }, [pathname, searchParams, routeKey]);

  useEffect(() => {
    const onConsentChange = (evt: Event) => {
      const detail = (evt as CustomEvent<ConsentPreferences>).detail;
      const prefs = detail || getConsentPreferences();
      if (!prefs || !prefs.advertising) {
        purgeAttributionStorage();
      } else {
        captureCurrentAttribution();
      }

      if (prefs && (prefs.analytics || prefs.advertising) && lastTrackedRouteRef.current !== routeKey) {
        lastTrackedRouteRef.current = routeKey;
        trackPageView(pathname || "/", searchParams);
      }
    };
    window.addEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
  }, [pathname, searchParams, routeKey]);

  return null;
}
