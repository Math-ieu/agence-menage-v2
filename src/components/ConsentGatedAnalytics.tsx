"use client";

import React, { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  hasAnalyticsConsent,
} from "@/lib/consent";

/**
 * Charge @vercel/analytics uniquement après consentement explicite
 * à la catégorie « Mesure d'audience » (conformité CNDP / TR-27).
 */
export default function ConsentGatedAnalytics() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(hasAnalyticsConsent());

    const handleUpdate = (event: Event) => {
      const detail = (event as CustomEvent<ConsentPreferences>).detail;
      if (detail && typeof detail.analytics === "boolean") {
        setAllowed(detail.analytics);
      } else {
        setAllowed(hasAnalyticsConsent());
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, handleUpdate);
    };
  }, []);

  if (!allowed) {
    return null;
  }

  return <Analytics />;
}
