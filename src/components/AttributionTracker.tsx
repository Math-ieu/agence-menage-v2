"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CONSENT_UPDATED_EVENT, getStoredConsent } from "@/lib/consent";
import { captureCurrentAttribution, purgeAttributionStorage } from "@/lib/attribution";

/**
 * Suit automatiquement la provenance marketing sur chaque changement de page Next.js (SPA)
 * et purge immédiatement le stockage en cas de refus de consentement (Loi 09-08).
 */
export default function AttributionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";

  useEffect(() => {
    if (getStoredConsent() === "rejected") {
      purgeAttributionStorage();
      return;
    }
    captureCurrentAttribution();
  }, [pathname, searchKey]);

  useEffect(() => {
    const onConsentChange = (evt: Event) => {
      const detail = (evt as CustomEvent<"accepted" | "rejected">).detail;
      const choice = detail || getStoredConsent();
      if (choice === "rejected") {
        purgeAttributionStorage();
      } else if (choice === "accepted") {
        captureCurrentAttribution();
      }
    };
    window.addEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
  }, []);

  return null;
}
