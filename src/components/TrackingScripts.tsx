"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  ensureGoogleConsentDefault,
  getConsentPreferences,
  updateGoogleConsentMode,
} from "@/lib/consent";

const GTM_PUBLIC_ENABLED = process.env.NEXT_PUBLIC_GTM_ENABLED !== "false";
const GTM_PREVIEW_STORAGE_KEY = "am_gtm_preview_session";

function detectGtmPreviewSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("gtm_debug") || params.has("gtm_auth") || params.has("gtm_preview")) {
      window.sessionStorage.setItem(GTM_PREVIEW_STORAGE_KEY, "1");
      return true;
    }
    return window.sessionStorage.getItem(GTM_PREVIEW_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function TrackingScripts() {
  const [isProd, setIsProd] = useState(false);
  const [gtmAllowed, setGtmAllowed] = useState(GTM_PUBLIC_ENABLED);
  const [hasOptionalConsent, setHasOptionalConsent] = useState(false);
  const [loadGtm, setLoadGtm] = useState(false);

  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === "agencemenage.ma" || hostname === "www.agencemenage.ma") {
      setIsProd(true);
    }

    const previewSession = detectGtmPreviewSession();
    const canLoadGtm = GTM_PUBLIC_ENABLED || previewSession;
    setGtmAllowed(canLoadGtm);

    ensureGoogleConsentDefault();
    const stored = getConsentPreferences();
    const allowed = Boolean(stored && (stored.analytics || stored.advertising));
    setHasOptionalConsent(allowed);
    if (stored) {
      updateGoogleConsentMode(stored);
    }

    const handleConsentUpdated = (event: Event) => {
      const detail = (event as CustomEvent<ConsentPreferences>).detail;
      const next = detail || getConsentPreferences();
      const nextAllowed = Boolean(next && (next.analytics || next.advertising));
      setHasOptionalConsent(nextAllowed);
      if (nextAllowed && canLoadGtm) {
        setLoadGtm(true);
      } else {
        setLoadGtm(false);
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    };
  }, []);

  useEffect(() => {
    if (!isProd || !gtmAllowed || !hasOptionalConsent || loadGtm) return;

    const loadTracking = () => {
      setLoadGtm(true);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener("scroll", loadTracking);
      window.removeEventListener("click", loadTracking);
      window.removeEventListener("mousemove", loadTracking);
      window.removeEventListener("touchstart", loadTracking);
      window.removeEventListener("keydown", loadTracking);
      clearTimeout(timeoutId);
    };

    window.addEventListener("scroll", loadTracking, { passive: true });
    window.addEventListener("click", loadTracking, { passive: true });
    window.addEventListener("mousemove", loadTracking, { passive: true });
    window.addEventListener("touchstart", loadTracking, { passive: true });
    window.addEventListener("keydown", loadTracking, { passive: true });

    const timeoutId = setTimeout(loadTracking, 4000);
    return cleanup;
  }, [isProd, gtmAllowed, hasOptionalConsent, loadGtm]);

  if (!isProd || !gtmAllowed) {
    return null;
  }

  return (
    <>
      {/* Point d'entrée unique GTM-MCPC5PJJ (Consent Mode v2 default est déjà initialisé en synchrone dans <head> — GTM-01) */}
      {gtmAllowed && hasOptionalConsent && loadGtm && (
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-MCPC5PJJ');
            `,
          }}
        />
      )}
    </>
  );
}
