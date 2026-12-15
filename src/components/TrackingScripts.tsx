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

export default function TrackingScripts() {
  const [isProd, setIsProd] = useState(false);
  const [hasOptionalConsent, setHasOptionalConsent] = useState(false);
  const [loadGtm, setLoadGtm] = useState(false);

  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === "agencemenage.ma" || hostname === "www.agencemenage.ma") {
      setIsProd(true);
    }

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
      if (nextAllowed) {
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
    if (!isProd || !hasOptionalConsent || loadGtm) return;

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
  }, [isProd, hasOptionalConsent, loadGtm]);

  if (!isProd) {
    return null;
  }

  return (
    <>
      {/* Initialisation unique window.dataLayer + Basic Consent Mode v2 (tout refusé par défaut) */}
      <Script
        id="google-consent-default"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            if (!window.__amConsentDefaultInit) {
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = window.gtag || gtag;
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied',
                'wait_for_update': 500
              });
              window.__amConsentDefaultInit = true;
            }
          `,
        }}
      />

      {/* Point d'entrée unique GTM-MCPC5PJJ (le gtag.js direct redondant AW-17907112455 a été retiré — TR-18) */}
      {hasOptionalConsent && loadGtm && (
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
